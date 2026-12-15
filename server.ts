import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(express.json({ limit: '10mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Translation & Classroom English Generator endpoint
app.post('/api/translate-classroom', async (req, res) => {
  try {
    const { text, gradeLevel = 'primary', tone = 'friendly' } = req.body;

    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Nội dung dịch không được để trống.' });
      return;
    }

    const systemInstruction = `Bạn là chuyên gia sư phạm tiếng Anh bản ngữ chuyên hỗ trợ giáo viên Việt Nam giao tiếp hiệu quả với học sinh trên lớp.
Nhiệm vụ: Chuyển đổi câu khẩu lệnh, lời giảng hoặc câu nói tiếng Việt của giáo viên thành câu tiếng Anh sư phạm tự nhiên, chuẩn xác, dễ hiểu và phù hợp với học sinh.
Thông tin đối tượng học sinh:
- 'primary': Học sinh Tiểu học (Cấp 1) - Cần câu ngắn gọn, từ ngữ đơn giản, ngữ điệu vui vẻ, rõ ràng, giàu hình ảnh.
- 'secondary': Học sinh THCS/THPT (Cấp 2, 3) - Cần câu tự nhiên, giao tiếp chuẩn mực, ngữ điệu thân thiện hoặc trang trọng.
- 'general': Giao tiếp chung trong lớp học.
Tông giọng mong muốn: ${tone} ('friendly': thân thiện, ấm áp; 'disciplined': nghiêm túc, tập trung giữ trật tự; 'encouraging': khen ngợi, động viên; 'instruction': hướng dẫn bài tập).`;

    const prompt = `Dịch và chuẩn hóa câu nói sau của giáo viên sang tiếng Anh giao tiếp lớp học: "${text}". Cấp độ: ${gradeLevel}. Tông giọng: ${tone}.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            english: {
              type: Type.STRING,
              description: 'Câu tiếng Anh chính xác, chuẩn sư phạm cho giáo viên nói với học sinh',
            },
            ipa: {
              type: Type.STRING,
              description: 'Phiên âm quốc tế IPA chuẩn xác của câu tiếng Anh',
            },
            vietnameseMeaning: {
              type: Type.STRING,
              description: 'Nghĩa tiếng Việt chuẩn xác và dễ hiểu',
            },
            pronunciationTip: {
              type: Type.STRING,
              description: 'Mẹo phát âm cho giáo viên (nhấn trọng âm, nối âm, âm đuôi /s/, /t/, /d/, ngữ điệu lên xuống)',
            },
            breakdown: {
              type: Type.ARRAY,
              description: 'Phân tích các từ vựng hoặc cụm từ quan trọng trong câu',
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  ipa: { type: Type.STRING },
                  meaning: { type: Type.STRING },
                },
                required: ['word', 'ipa', 'meaning'],
              },
            },
            alternatives: {
              type: Type.ARRAY,
              description: '2 đến 3 cách diễn đạt khác phổ biến trong lớp học',
              items: { type: Type.STRING },
            },
            studentResponse: {
              type: Type.STRING,
              description: 'Phản ứng hoặc câu trả lời mẫu mà học sinh sẽ nói/làm lại bằng tiếng Anh',
            },
            category: {
              type: Type.STRING,
              description: 'Nhóm khẩu lệnh: Chào hỏi, Kỷ luật/Trật tự, Chỉ dẫn làm bài, Khen ngợi, Hỏi đáp, Kết thúc',
            },
          },
          required: [
            'english',
            'ipa',
            'vietnameseMeaning',
            'pronunciationTip',
            'breakdown',
            'alternatives',
            'studentResponse',
            'category',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in translate-classroom:', err);
    res.status(500).json({
      error: 'Không thể xử lý yêu cầu lúc này.',
      details: err?.message || String(err),
    });
  }
});

// Gemini Studio Quality TTS endpoint
app.post('/api/tts', async (req, res) => {
  try {
    const { text, voice = 'Kore', style } = req.body;

    if (!text) {
      res.status(400).json({ error: 'Text is required for TTS' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      // Allow graceful client fallback to browser SpeechSynthesis
      res.json({ fallback: true, message: 'No Gemini API key, using browser speech' });
      return;
    }

    // Call gemini-3.8-flash-lite-tts
    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text,
              speechMetadata: {
                style: style || 'A warm, clear, supportive English teacher speaking distinctly to elementary and junior high school students.',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: voice || 'Kore', // Options: 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
            },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (base64Audio) {
      res.json({
        success: true,
        audioData: base64Audio,
        mimeType: 'audio/wav',
      });
    } else {
      res.json({
        fallback: true,
        message: 'No audio returned, use browser speech synthesis',
      });
    }
  } catch (err: any) {
    console.warn('TTS error (falling back to browser speech synthesis):', err?.message);
    res.json({
      fallback: true,
      error: err?.message || 'TTS unavailable',
    });
  }
});

// Student Speech Practice Evaluation endpoint
app.post('/api/evaluate-speech', async (req, res) => {
  try {
    const { targetText, spokenText, studentGrade = 'primary' } = req.body;

    if (!targetText || !spokenText) {
      res.status(400).json({ error: 'Missing targetText or spokenText' });
      return;
    }

    const prompt = `Bạn là giáo viên bản ngữ đang lắng nghe một học sinh Việt Nam (${studentGrade}) luyện phát âm tiếng Anh.
Câu mục tiêu giáo viên yêu cầu nói: "${targetText}"
Câu học sinh đã nói vào micro: "${spokenText}"

Hãy đánh giá và nhận xét khích lệ học sinh:
- Số sao đánh giá (từ 1 đến 5 sao)
- Lời khen ngợi bằng tiếng Anh ngắn gọn và ấm áp (e.g., "Awesome job, champion!", "Very close, keep going!")
- Nhận xét và hướng dẫn cải thiện bằng tiếng Việt thân ái, chỉ ra từ nào học sinh nói đúng và từ nào cần chú ý âm đuôi hay phát âm lại.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            stars: {
              type: Type.INTEGER,
              description: 'Điểm đánh giá từ 1 đến 5 sao',
            },
            cheerEnglish: {
              type: Type.STRING,
              description: 'Lời khen tiếng Anh khích lệ học sinh',
            },
            feedbackVietnamese: {
              type: Type.STRING,
              description: 'Nhận xét tiếng Việt thân thiện, chỉ dẫn cụ thể',
            },
            matchingAccuracy: {
              type: Type.INTEGER,
              description: 'Tỉ lệ tương đồng từ 0 đến 100%',
            },
          },
          required: ['stars', 'cheerEnglish', 'feedbackVietnamese', 'matchingAccuracy'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err: any) {
    console.error('Error in evaluate-speech:', err);
    res.status(500).json({
      error: 'Không thể đánh giá phát âm lúc này',
      details: err?.message || String(err),
    });
  }
});

// Dev vs Prod Vite Integration
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClassroomSpeak AI server listening on port ${PORT}`);
  });
}

startServer();
