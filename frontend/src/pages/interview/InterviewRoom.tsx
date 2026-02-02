import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Card,
  Button,
  Typography,
  Progress,
  Space,
  Spin,
  message,
  Result,
  Tag,
  Alert,
  Modal,
  Avatar,
  Tooltip,
} from 'antd';
import {
  PlayCircleOutlined,
  CheckCircleOutlined,
  RobotOutlined,
  UserOutlined,
  LoadingOutlined,
  ClockCircleOutlined,
  AudioOutlined,
  AudioMutedOutlined,
  VideoCameraOutlined,
  StopOutlined,
  SoundOutlined,
} from '@ant-design/icons';
import { io, Socket } from 'socket.io-client';
import { interviewApi, type InterviewDetail } from '../../api/interview';

const { Title, Text, Paragraph } = Typography;

type InterviewPhase = 'loading' | 'ready' | 'interviewing' | 'processing' | 'followup' | 'completed' | 'error';

interface Question {
  id: number;
  content: string;
  type: string;
  difficulty: number;
}

interface ChatMessage {
  id: string;
  role: 'ai' | 'candidate';
  content: string;
  type?: 'opening' | 'question' | 'followUp' | 'transition' | 'closing';
  timestamp: Date;
}

const questionTypeMap: Record<string, { color: string; text: string }> = {
  TECHNICAL: { color: 'blue', text: '技术题' },
  BEHAVIORAL: { color: 'green', text: '行为题' },
  SITUATIONAL: { color: 'orange', text: '情景题' },
};

// 语音识别 API
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const InterviewRoom = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // 基础状态
  const [phase, setPhase] = useState<InterviewPhase>('loading');
  const [interview, setInterview] = useState<InterviewDetail | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [followUpCount, setFollowUpCount] = useState(0);
  const [maxFollowUps] = useState(2);

  // 用于在回调中访问最新状态
  const phaseRef = useRef<InterviewPhase>('loading');
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // 媒体状态
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [canListen, setCanListen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  // Refs
  const socketRef = useRef<Socket | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const transcriptRef = useRef<string>(''); // 用 ref 同步 transcript
  const isSubmittingRef = useRef<boolean>(false); // 防止重复提交
  const speechQueueRef = useRef<string[]>([]); // 语音队列
  const isSpeakingRef = useRef<boolean>(false); // 是否正在播放语音
  const preferredVoiceRef = useRef<SpeechSynthesisVoice | null>(null); // 优选语音

  // 获取最佳中文语音
  const getBestChineseVoice = useCallback(() => {
    if (preferredVoiceRef.current) return preferredVoiceRef.current;
    
    const voices = window.speechSynthesis?.getVoices() || [];
    // 优先选择这些更自然的语音
    const preferredNames = [
      'Microsoft Xiaoxiao Online', // 微软晓晓（最自然）
      'Microsoft Yunxi Online',    // 微软云希
      'Google 普通话',
      'Tingting',                  // macOS 婷婷
      'Sinji',                     // macOS
    ];
    
    for (const name of preferredNames) {
      const voice = voices.find(v => v.name.includes(name));
      if (voice) {
        preferredVoiceRef.current = voice;
        return voice;
      }
    }
    
    // 找任意中文语音
    const chineseVoice = voices.find(v => 
      v.lang.includes('zh') || v.lang.includes('CN') || v.lang.includes('cmn')
    );
    if (chineseVoice) {
      preferredVoiceRef.current = chineseVoice;
      return chineseVoice;
    }
    
    return null;
  }, []);

  // 初始化语音列表
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // 语音列表可能异步加载
      window.speechSynthesis.onvoiceschanged = () => {
        getBestChineseVoice();
      };
      getBestChineseVoice();
    }
  }, [getBestChineseVoice]);

  // 工具函数
  const genId = () => Math.random().toString(36).substring(2, 9);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 停止 TTS
  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      speechQueueRef.current = []; // 清空队列
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setCanListen(true);
    }
  }, []);

  // 播放队列中的下一条语音
  const speakNext = useCallback(() => {
    if (!('speechSynthesis' in window)) {
      setCanListen(true);
      return;
    }

    if (speechQueueRef.current.length === 0) {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setCanListen(true);
      return;
    }

    const text = speechQueueRef.current.shift()!;
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setCanListen(false);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.95; // 稍慢一点更自然
    utterance.pitch = 1.0; // 音调
    
    // 使用优选语音
    const voice = getBestChineseVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      // 播放完当前的，继续播放队列中的下一条
      speakNext();
    };

    utterance.onerror = () => {
      // 出错也继续播放下一条
      speakNext();
    };

    window.speechSynthesis.speak(utterance);
  }, [getBestChineseVoice]);

  // 添加语音到队列
  const addToSpeechQueue = useCallback((text: string) => {
    speechQueueRef.current.push(text);
    // 如果当前没有在播放，开始播放
    if (!isSpeakingRef.current) {
      speakNext();
    }
  }, [speakNext]);

  // 打断当前语音并播放指定内容，播放完后执行回调
  const speakWithCallback = useCallback((text: string, onComplete: () => void) => {
    if (!('speechSynthesis' in window)) {
      onComplete();
      return;
    }

    // 打断当前语音并清空队列
    window.speechSynthesis.cancel();
    speechQueueRef.current = [];
    
    isSpeakingRef.current = true;
    setIsSpeaking(true);
    setCanListen(false);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    
    // 使用优选语音
    const voice = getBestChineseVoice();
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onend = () => {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setCanListen(true);
      onComplete();
    };

    utterance.onerror = () => {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setCanListen(true);
      onComplete();
    };

    window.speechSynthesis.speak(utterance);
  }, []);

  // 初始化摄像头
  const initCamera = useCallback(async () => {
    try {
      console.log('请求摄像头权限...');
      setCameraReady(false);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: true,
      });
      
      console.log('获取到媒体流:', stream.getTracks().map(t => `${t.kind}: ${t.label}`));
      mediaStreamRef.current = stream;

      // 直接设置为就绪，stream 获取成功就表示摄像头可用
      setCameraReady(true);
      
      return true;
    } catch (err) {
      console.error('摄像头初始化失败:', err);
      message.error('无法访问摄像头/麦克风，请检查权限设置');
      return false;
    }
  }, []);
  
  // video ref callback - 当 video 元素挂载时自动绑定 stream
  const videoRefCallback = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video && mediaStreamRef.current) {
      console.log('Video 元素挂载，绑定视频流');
      video.srcObject = mediaStreamRef.current;
      video.play().catch(err => {
        console.log('自动播放失败（可忽略）:', err.message);
      });
    }
  }, []);

  // 开始录制视频
  const startRecording = useCallback(() => {
    if (!mediaStreamRef.current) return;

    try {
      recordedChunksRef.current = [];
      
      const options = { mimeType: 'video/webm;codecs=vp9,opus' };
      let mediaRecorder: MediaRecorder;
      
      try {
        mediaRecorder = new MediaRecorder(mediaStreamRef.current, options);
      } catch {
        // 如果不支持 vp9，尝试其他格式
        mediaRecorder = new MediaRecorder(mediaStreamRef.current, { mimeType: 'video/webm' });
      }

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        console.log('录制停止，共 ', recordedChunksRef.current.length, ' 个片段');
        
        if (recordedChunksRef.current.length > 0) {
          const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
          console.log('视频大小:', (blob.size / 1024 / 1024).toFixed(2), 'MB');
          
          // 上传视频
          await uploadVideo(blob);
        }
      };

      mediaRecorder.start(1000); // 每秒保存一次
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      console.log('开始录制视频');
    } catch (err) {
      console.error('录制启动失败:', err);
    }
  }, []);

  // 停止录制
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      console.log('停止录制');
    }
  }, []); // 不依赖 isRecording，用 mediaRecorder.state 判断

  // 上传视频
  const uploadVideo = async (blob: Blob) => {
    if (!id) return;

    try {
      const formData = new FormData();
      formData.append('file', blob, `interview-${id}-${Date.now()}.webm`);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/upload/interview/${id}/video`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log('视频上传成功:', result.url);
        message.success('面试视频已保存');
      } else {
        console.error('视频上传失败');
      }
    } catch (err) {
      console.error('视频上传错误:', err);
    }
  };

  // 切换视频
  const toggleVideo = useCallback(() => {
    if (mediaStreamRef.current) {
      const videoTrack = mediaStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  }, []);

  // 切换音频
  const toggleAudio = useCallback(() => {
    if (mediaStreamRef.current) {
      const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  }, []);

  // 初始化语音识别
  const initSpeechRecognition = useCallback(() => {
    if (!SpeechRecognition) {
      message.warning('浏览器不支持语音识别，请使用 Chrome');
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'zh-CN';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        transcriptRef.current += finalTranscript;
        setTranscript(transcriptRef.current);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('语音识别错误:', event.error);
      if (event.error !== 'no-speech' && event.error !== 'aborted') {
        message.error(`语音识别错误: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return recognition;
  }, []);

  // 开始语音识别
  const startListening = useCallback(() => {
    if (!canListen) {
      message.info('请等待 AI 说完');
      return;
    }

    if (!recognitionRef.current) {
      recognitionRef.current = initSpeechRecognition();
    }

    if (recognitionRef.current) {
      transcriptRef.current = '';
      setTranscript('');
      isSubmittingRef.current = false;
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('语音识别启动失败:', err);
      }
    }
  }, [canListen, initSpeechRecognition]);

  // 停止语音识别并提交
  const stopListeningAndSubmit = useCallback(() => {
    // 防止重复提交
    if (isSubmittingRef.current) {
      return;
    }
    
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      isSubmittingRef.current = true;

      // 使用 ref 获取当前 transcript
      setTimeout(() => {
        const currentTranscript = transcriptRef.current.trim();
        if (currentTranscript) {
          setMessages(prev => [...prev, {
            id: genId(),
            role: 'candidate',
            content: currentTranscript,
            timestamp: new Date(),
          }]);
          socketRef.current?.emit('candidateAnswer', { content: currentTranscript });
          setCanListen(false);
          transcriptRef.current = '';
          setTranscript('');
        } else {
          message.warning('未检测到语音，请重新说话');
          isSubmittingRef.current = false;
        }
      }, 300);
    }
  }, [isListening]);

  // WebSocket 连接
  useEffect(() => {
    if (!id) return;

    const socket = io(import.meta.env.VITE_WS_URL || 'http://localhost:3000', {
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('WebSocket 已连接');
      socket.emit('joinInterview', { interviewId: Number(id) });
    });

    socket.on('joinedInterview', (data) => {
      console.log('已加入面试:', data);
      setTotalQuestions(data.totalQuestions);
      setPhase('ready');
    });

    socket.on('aiMessage', (data) => {
      setMessages(prev => [...prev, {
        id: genId(),
        role: 'ai',
        content: data.content,
        type: data.type,
        timestamp: new Date(),
      }]);

      // 跳过追问的过场话：打断当前语音，播完后请求下一题
      if (data.type === 'skip-transition') {
        speakWithCallback(data.content, () => {
          socket.emit('requestNextQuestion');
        });
      } else {
        // 普通消息添加到语音队列，按顺序播放
        addToSpeechQueue(data.content);
      }
    });

    socket.on('question', (data) => {
      message.destroy();
      setCurrentQuestion(data.question);
      setQuestionIndex(data.index);
      setTotalQuestions(data.total);
      setFollowUpCount(0);
      setTranscript('');
      setPhase('interviewing');
    });

    socket.on('followUp', (data) => {
      setFollowUpCount(data.count);
      setTranscript('');
      setPhase('followup');
    });

    socket.on('aiAnalysis', (data) => {
      console.log('AI 分析:', data);
    });

    socket.on('processing', () => {
      setPhase('processing');
    });

    socket.on('interviewCompleted', () => {
      setPhase('completed');
    });

    socket.on('error', (data) => {
      message.destroy();
      message.error(data.message);
      if (phaseRef.current === 'loading') {
        setPhase('error');
      }
    });

    socket.on('disconnect', () => {
      console.log('WebSocket 断开');
    });

    return () => {
      socket.disconnect();
    };
  }, [id]);

  // 加载面试数据
  useEffect(() => {
    const fetchInterview = async () => {
      if (!id) return;
      try {
        const data = await interviewApi.getById(Number(id));
        setInterview(data);
        if (data.status === 'COMPLETED') {
          setPhase('completed');
        } else if (data.status === 'CANCELLED') {
          setPhase('error');
        }
      } catch (error: unknown) {
        const err = error as { message?: string };
        message.error(err.message || '加载面试失败');
        setPhase('error');
      }
    };
    fetchInterview();
  }, [id]);

  // 计时器
  useEffect(() => {
    if (phase === 'interviewing' || phase === 'followup') {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // 自动滚动消息
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 面试完成时停止录制
  useEffect(() => {
    if (phase === 'completed' && isRecording) {
      stopRecording();
    }
  }, [phase, isRecording, stopRecording]);

  // 清理
  useEffect(() => {
    return () => {
      // 清理时停止所有媒体
      window.speechSynthesis?.cancel();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []); // 空依赖，只在组件卸载时执行

  // 开始面试
  const handleStartInterview = async () => {
    message.loading('正在初始化摄像头...', 0);

    const cameraOk = await initCamera();
    if (!cameraOk) {
      message.destroy();
      return;
    }

    recognitionRef.current = initSpeechRecognition();

    // 开始录制
    setTimeout(() => {
      startRecording();
    }, 500);

    if (socketRef.current?.connected) {
      socketRef.current.emit('startInterview');
    } else {
      message.destroy();
      message.error('WebSocket 未连接，请刷新页面');
    }
  };

  const handleSkipFollowUp = () => {
    socketRef.current?.emit('skipFollowUp');
  };

  const handleExit = () => {
    Modal.confirm({
      title: '确认退出面试？',
      content: '退出后面试进度将丢失',
      okText: '确认退出',
      cancelText: '继续面试',
      onOk: () => {
        stopSpeaking();
        stopRecording();
        if (recognitionRef.current) {
          try { recognitionRef.current.stop(); } catch {}
        }
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(track => track.stop());
        }
        navigate('/');
      },
    });
  };

  // 渲染视频区域
  const renderVideoArea = () => (
    <Card size="small" style={{ marginBottom: 16 }} styles={{ body: { padding: 12 } }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {/* 候选人视频 */}
        <div style={{ flex: 1, position: 'relative' }}>
          <video
            ref={videoRefCallback}
            autoPlay
            muted
            playsInline
            style={{
              width: '100%',
              height: 180,
              backgroundColor: '#1a1a1a',
              borderRadius: 8,
              objectFit: 'cover',
              transform: 'scaleX(-1)', // 镜像显示
            }}
          />
          {!cameraReady && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#1a1a1a',
              borderRadius: 8,
            }}>
              <Spin tip="正在加载摄像头..." />
            </div>
          )}
          <div style={{ position: 'absolute', bottom: 8, left: 8, display: 'flex', gap: 8 }}>
            <Tooltip title={isVideoEnabled ? '关闭摄像头' : '开启摄像头'}>
              <Button
                size="small"
                type={isVideoEnabled ? 'default' : 'primary'}
                danger={!isVideoEnabled}
                icon={isVideoEnabled ? <VideoCameraOutlined /> : <StopOutlined />}
                onClick={toggleVideo}
              />
            </Tooltip>
            <Tooltip title={isAudioEnabled ? '静音' : '取消静音'}>
              <Button
                size="small"
                type={isAudioEnabled ? 'default' : 'primary'}
                danger={!isAudioEnabled}
                icon={isAudioEnabled ? <AudioOutlined /> : <AudioMutedOutlined />}
                onClick={toggleAudio}
              />
            </Tooltip>
          </div>
          <Tag style={{ position: 'absolute', top: 8, left: 8 }}>
            <UserOutlined /> 我
          </Tag>
          {isRecording && (
            <Tag color="red" style={{ position: 'absolute', top: 8, right: 8 }}>
              ● 录制中
            </Tag>
          )}
        </div>

        {/* AI 面试官 */}
        <div style={{
          flex: 1,
          height: 180,
          backgroundColor: '#1890ff15',
          borderRadius: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}>
          <Avatar
            size={64}
            icon={<RobotOutlined />}
            style={{
              backgroundColor: '#1890ff',
              marginBottom: 8,
              animation: isSpeaking ? 'pulse 1s infinite' : 'none',
            }}
          />
          <Text strong>AI 面试官</Text>
          {isSpeaking && (
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
              <SoundOutlined style={{ color: '#1890ff' }} />
              <Text type="secondary" style={{ fontSize: 12 }}>正在说话...</Text>
              <Button size="small" type="link" onClick={stopSpeaking} style={{ fontSize: 12, padding: 0 }}>
                停止
              </Button>
            </div>
          )}
          <Tag style={{ position: 'absolute', top: 8, left: 8 }}>
            <RobotOutlined /> AI
          </Tag>
        </div>
      </div>
    </Card>
  );

  // 渲染对话区域
  const renderChatArea = () => (
    <Card
      size="small"
      title={
        <Space>
          <span>对话记录</span>
          {phase !== 'completed' && (
            <Tag color="processing">
              <ClockCircleOutlined /> {formatTime(elapsedTime)}
            </Tag>
          )}
        </Space>
      }
      style={{ marginBottom: 16, height: 300 }}
      styles={{ body: { height: 250, overflow: 'auto', padding: '12px 16px' } }}
    >
      {messages.map((msg) => (
        <div
          key={msg.id}
          style={{
            display: 'flex',
            marginBottom: 12,
            flexDirection: msg.role === 'candidate' ? 'row-reverse' : 'row',
          }}
        >
          <Avatar
            size="small"
            icon={msg.role === 'ai' ? <RobotOutlined /> : <UserOutlined />}
            style={{
              backgroundColor: msg.role === 'ai' ? '#1890ff' : '#52c41a',
              flexShrink: 0,
            }}
          />
          <div
            style={{
              maxWidth: '75%',
              padding: '8px 12px',
              borderRadius: 12,
              backgroundColor: msg.role === 'ai' ? '#f0f0f0' : '#1890ff',
              color: msg.role === 'ai' ? '#000' : '#fff',
              marginLeft: msg.role === 'ai' ? 8 : 0,
              marginRight: msg.role === 'candidate' ? 8 : 0,
            }}
          >
            <Text style={{ color: msg.role === 'candidate' ? '#fff' : '#000' }}>
              {msg.content}
            </Text>
          </div>
        </div>
      ))}
      <div ref={messagesEndRef} />
    </Card>
  );

  // 渲染语音输入区域
  const renderVoiceInputArea = () => {
    if (phase === 'processing') {
      return (
        <Card>
          <div style={{ textAlign: 'center', padding: 20 }}>
            <LoadingOutlined style={{ fontSize: 24, color: '#1890ff', marginBottom: 8 }} />
            <div>AI 正在分析您的回答...</div>
          </div>
        </Card>
      );
    }

    if (phase === 'interviewing' || phase === 'followup') {
      return (
        <Card size="small">
          {currentQuestion && (
            <Alert
              type="info"
              showIcon
              icon={<RobotOutlined />}
              message={
                <Space>
                  <span>第 {questionIndex + 1}/{totalQuestions} 题</span>
                  <Tag color={questionTypeMap[currentQuestion.type]?.color}>
                    {questionTypeMap[currentQuestion.type]?.text}
                  </Tag>
                  {phase === 'followup' && (
                    <Tag color="orange">追问 {followUpCount}/{maxFollowUps}</Tag>
                  )}
                </Space>
              }
              description={currentQuestion.content}
              style={{ marginBottom: 12 }}
            />
          )}

          <Progress
            percent={Math.round(((questionIndex + 1) / totalQuestions) * 100)}
            size="small"
            style={{ marginBottom: 12 }}
          />

          {(isListening || transcript) && (
            <div style={{
              marginBottom: 12,
              padding: 12,
              backgroundColor: '#f6ffed',
              borderRadius: 8,
              border: '1px solid #b7eb8f',
              minHeight: 60,
            }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                <AudioOutlined style={{ marginRight: 4 }} />
                {isListening ? '正在听您说话...' : '您说的内容：'}
              </Text>
              <div style={{ marginTop: 4, fontSize: 14 }}>
                {transcript || (isListening ? <span style={{ color: '#999' }}>请开始说话...</span> : '')}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            {!isListening ? (
              <Button
                type="primary"
                size="large"
                icon={<AudioOutlined />}
                onClick={startListening}
                disabled={!canListen || isSpeaking}
                style={{ width: 200, height: 50 }}
              >
                {isSpeaking ? '等待 AI 说完...' : (canListen ? '点击开始回答' : '请等待...')}
              </Button>
            ) : (
              <Button
                type="primary"
                danger
                size="large"
                icon={<StopOutlined />}
                onClick={stopListeningAndSubmit}
                style={{ width: 200, height: 50, animation: 'pulse 1s infinite' }}
              >
                点击结束回答
              </Button>
            )}
          </div>

          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {isListening
                ? '正在录音，说完后点击按钮结束'
                : (isSpeaking ? '请等待 AI 说完后再回答' : '点击按钮开始语音回答')}
            </Text>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Space>
              <Button onClick={handleExit}>退出面试</Button>
              {phase === 'followup' && <Button onClick={handleSkipFollowUp}>跳过追问</Button>}
            </Space>
          </div>
        </Card>
      );
    }

    return null;
  };

  // 渲染不同阶段
  const renderContent = () => {
    switch (phase) {
      case 'loading':
        return (
          <div style={{ textAlign: 'center', padding: 100 }}>
            <Spin size="large" />
            <div style={{ marginTop: 16 }}>加载面试信息...</div>
          </div>
        );

      case 'ready':
        return (
          <Card style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center' }}>
            <RobotOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 24 }} />
            <Title level={3}>准备开始 AI 视频面试</Title>
            {interview && (
              <Paragraph type="secondary">
                您将参加 <Text strong>{interview.position.title}</Text> 岗位的面试
              </Paragraph>
            )}
            <div style={{ textAlign: 'left', margin: '24px 0', padding: '0 24px' }}>
              <Paragraph><Text strong>面试须知：</Text></Paragraph>
              <ul style={{ color: '#666' }}>
                <li>本次面试共 <Text strong>{totalQuestions}</Text> 道题目</li>
                <li>AI 会根据您的回答进行智能追问（最多2轮）</li>
                <li>请允许摄像头和麦克风权限</li>
                <li><Text strong style={{ color: '#ff4d4f' }}>面试过程将被录制</Text></li>
                <li>AI 面试官会用语音与您对话</li>
                <li><Text strong style={{ color: '#1890ff' }}>您需要用语音回答问题</Text></li>
                <li>请使用 Chrome 浏览器以获得最佳体验</li>
              </ul>
            </div>
            <Button type="primary" size="large" icon={<PlayCircleOutlined />} onClick={handleStartInterview}>
              开始面试
            </Button>
          </Card>
        );

      case 'interviewing':
      case 'followup':
      case 'processing':
        return (
          <>
            {renderVideoArea()}
            {renderChatArea()}
            {renderVoiceInputArea()}
          </>
        );

      case 'completed':
        return (
          <Result
            status="success"
            icon={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
            title="面试完成！"
            subTitle={`用时 ${formatTime(elapsedTime)}，共回答 ${totalQuestions} 道题目`}
            extra={[
              <Button type="primary" key="home" onClick={() => navigate('/')}>
                返回首页
              </Button>,
            ]}
          />
        );

      case 'error':
        return (
          <Result
            status="error"
            title="面试异常"
            subTitle="无法加载面试信息，请检查链接是否正确。"
            extra={
              <Button type="primary" onClick={() => navigate('/')}>
                返回首页
              </Button>
            }
          />
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', padding: '24px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {interview && phase !== 'loading' && phase !== 'error' && (
          <div style={{ marginBottom: 16, textAlign: 'center' }}>
            <Title level={4} style={{ marginBottom: 8 }}>
              <VideoCameraOutlined style={{ marginRight: 8 }} />
              AI 视频面试 - {interview.position.title}
            </Title>
            {interview.position.department && <Tag color="blue">{interview.position.department}</Tag>}
          </div>
        )}
        {renderContent()}
      </div>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default InterviewRoom;
