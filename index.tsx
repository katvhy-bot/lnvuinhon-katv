
import React, { useState, useCallback, useEffect, useRef, FormEvent } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI, Modality } from "@google/genai";

// =================================================================
// GEMINI API SETUP (for analysis, not TTS)
// =================================================================
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });


// =================================================================
// TYPES (from types.ts)
// =================================================================
interface PracticeWord {
  word: string;
  startsWith: 'L' | 'N';
  difficulty: number;
}

type Difficulty = 'easy' | 'hard' | 'speaking' | 'communication';

type GameMode = 'system' | 'user_permanent' | 'user_temporary';

interface ScoreRecord {
  id: string;
  playerName: string;
  correct: number;
  total: number;
  difficulty: Difficulty;
  timestamp: number;
  duration: number; // in seconds
}

interface CommunicationQuestion {
  hint: string;
  answer: string;
}


// =================================================================
// CONSTANTS (from constants.ts)
// =================================================================
const WORD_LIST: PracticeWord[] = [
  // Words starting with L
  { word: 'Linh', startsWith: 'L', difficulty: 1 },
  { word: 'Lịch', startsWith: 'L', difficulty: 1 },
  { word: 'Lụa', startsWith: 'L', difficulty: 1 },
  { word: 'Lòng', startsWith: 'L', difficulty: 1 },
  { word: 'Lớp', startsWith: 'L', difficulty: 1 },
  { word: 'Lúc', startsWith: 'L', difficulty: 1 },
  { word: 'Lối', startsWith: 'L', difficulty: 1 },
  { word: 'Lỗ', startsWith: 'L', difficulty: 1 },
  { word: 'Lãi', startsWith: 'L', difficulty: 1 },
  { word: 'Lão', startsWith: 'L', difficulty: 1 },
  { word: 'Lực', startsWith: 'L', difficulty: 1 },
  { word: 'Lệnh', startsWith: 'L', difficulty: 1 },
  { word: 'Lưỡi', startsWith: 'L', difficulty: 1 },
  { word: 'Lươn', startsWith: 'L', difficulty: 1 },
  { word: 'Lưới', startsWith: 'L', difficulty: 1 },
  { word: 'Luật', startsWith: 'L', difficulty: 1 },
  { word: 'Lốp', startsWith: 'L', difficulty: 1 },
  { word: 'Lọ', startsWith: 'L', difficulty: 1 },
  { word: 'Lim', startsWith: 'L', difficulty: 1 },
  { word: 'Lân', startsWith: 'L', difficulty: 1 },
  { word: 'Lẻ', startsWith: 'L', difficulty: 1 },
  { word: 'Lác', startsWith: 'L', difficulty: 1 },
  { word: 'Lép', startsWith: 'L', difficulty: 1 },
  { word: 'Lập luận', startsWith: 'L', difficulty: 1 },
  { word: 'Lưu loát', startsWith: 'L', difficulty: 1 },
  { word: 'Lấp lánh', startsWith: 'L', difficulty: 1 },
  { word: 'Lạc lõng', startsWith: 'L', difficulty: 1 },
  { word: 'Làm lành', startsWith: 'L', difficulty: 1 },
  { word: 'Lạnh lùng', startsWith: 'L', difficulty: 1 },
  { word: 'Lung lay', startsWith: 'L', difficulty: 1 },
  { word: 'Lễ phép', startsWith: 'L', difficulty: 1 },
  { word: 'Lý lịch', startsWith: 'L', difficulty: 1 },
  { word: 'Làm lơ', startsWith: 'L', difficulty: 1 },
  { word: 'Lộn xộn', startsWith: 'L', difficulty: 1 },
  { word: 'Lưu luyến', startsWith: 'L', difficulty: 1 },
  { word: 'Lão làng', startsWith: 'L', difficulty: 1 },
  { word: 'Lực lưỡng', startsWith: 'L', difficulty: 1 },
  { word: 'Linh hoạt', startsWith: 'L', difficulty: 1 },
  { word: 'Lãng mạn', startsWith: 'L', difficulty: 1 },
  { word: 'Le lói', startsWith: 'L', difficulty: 1 },
  { word: 'Lo lắng', startsWith: 'L', difficulty: 1 },
  { word: 'Lanh lảnh', startsWith: 'L', difficulty: 1 },
  { word: 'Lúc lắc', startsWith: 'L', difficulty: 1 },
  { word: 'Lai lịch', startsWith: 'L', difficulty: 1 },
  { word: 'Lực lượng', startsWith: 'L', difficulty: 1 },
  { word: 'Lối sống', startsWith: 'L', difficulty: 1 },
  { word: 'Lòng tốt', startsWith: 'L', difficulty: 1 },
  { word: 'Lòng thành', startsWith: 'L', difficulty: 1 },
  { word: 'Lòng tin', startsWith: 'L', difficulty: 1 },
  { word: 'Lời thề', startsWith: 'L', difficulty: 1 },
  { word: 'Lời ru', startsWith: 'L', difficulty: 1 },
  { word: 'Lời khuyên', startsWith: 'L', difficulty: 1 },
  { word: 'Lưu bút', startsWith: 'L', difficulty: 1 },
  { word: 'Lưu niệm', startsWith: 'L', difficulty: 1 },
  { word: 'Lưu trữ', startsWith: 'L', difficulty: 1 },
  { word: 'Lên tiếng', startsWith: 'L', difficulty: 1 },
  { word: 'Làm gương', startsWith: 'L', difficulty: 1 },
  { word: 'Làm phiền', startsWith: 'L', difficulty: 1 },
  { word: 'Làm biếng', startsWith: 'L', difficulty: 1 },
  { word: 'Làm giàu', startsWith: 'L', difficulty: 1 },
  { word: 'Làm khó', startsWith: 'L', difficulty: 1 },
  { word: 'Làm chủ', startsWith: 'L', difficulty: 1 },
  { word: 'Lê thê', startsWith: 'L', difficulty: 1 },
  { word: 'Lan man', startsWith: 'L', difficulty: 1 },
  { word: 'Lãng du', startsWith: 'L', difficulty: 1 },
  { word: 'Lãng quên', startsWith: 'L', difficulty: 1 },
  { word: 'Lãng phí', startsWith: 'L', difficulty: 1 },
  { word: 'Liều lĩnh', startsWith: 'L', difficulty: 1 },
  { word: 'Lịch thiệp', startsWith: 'L', difficulty: 1 },
  { word: 'Lý tưởng', startsWith: 'L', difficulty: 1 },
  { word: 'Lỗi thời', startsWith: 'L', difficulty: 1 },
  { word: 'Lấn át', startsWith: 'L', difficulty: 1 },
  { word: 'Lấn chiếm', startsWith: 'L', difficulty: 1 },
  { word: 'La bàn', startsWith: 'L', difficulty: 1 },
  { word: 'Làng xóm', startsWith: 'L', difficulty: 1 },
  { word: 'Lá cây', startsWith: 'L', difficulty: 1 },
  { word: 'Lâu đài', startsWith: 'L', difficulty: 1 },
  { word: 'Lịch sử', startsWith: 'L', difficulty: 1 },
  { word: 'Lòng đất', startsWith: 'L', difficulty: 1 },
  { word: 'Lòng người', startsWith: 'L', difficulty: 1 },
  { word: 'Lời nói', startsWith: 'L', difficulty: 1 },
  { word: 'Lợi ích', startsWith: 'L', difficulty: 1 },
  { word: 'Lục địa', startsWith: 'L', difficulty: 1 },
  { word: 'Luật sư', startsWith: 'L', difficulty: 1 },
  { word: 'Lương tâm', startsWith: 'L', difficulty: 1 },
  { word: 'Lý do', startsWith: 'L', difficulty: 1 },
  { word: 'Làm lụng', startsWith: 'L', difficulty: 1 },
  { word: 'Làm quen', startsWith: 'L', difficulty: 1 },
  { word: 'Lạc đường', startsWith: 'L', difficulty: 1 },
  { word: 'Lắng nghe', startsWith: 'L', difficulty: 1 },
  { word: 'Lập công', startsWith: 'L', difficulty: 1 },
  { word: 'Lay động', startsWith: 'L', difficulty: 1 },
  { word: 'Luyện tập', startsWith: 'L', difficulty: 1 },
  { word: 'Lanh lợi', startsWith: 'L', difficulty: 1 },
  { word: 'Lâu đời', startsWith: 'L', difficulty: 1 },
  { word: 'Lịch sự', startsWith: 'L', difficulty: 1 },
  { word: 'Lợi hại', startsWith: 'L', difficulty: 1 },
  { word: 'Lười biếng', startsWith: 'L', difficulty: 1 },
  { word: 'Lung linh', startsWith: 'L', difficulty: 1 },
  { word: 'Loay hoay', startsWith: 'L', difficulty: 1 },
  // L words - Difficulty 2
  { word: 'Lẽo đẽo', startsWith: 'L', difficulty: 2 },
  { word: 'Lắt léo', startsWith: 'L', difficulty: 2 },
  { word: 'Lấp lửng', startsWith: 'L', difficulty: 2 },
  { word: 'Lâm ly', startsWith: 'L', difficulty: 2 },
  { word: 'Lúng túng', startsWith: 'L', difficulty: 2 },
  { word: 'Làm nũng', startsWith: 'L', difficulty: 2 },
  { word: 'Lủng củng', startsWith: 'L', difficulty: 2 },
  { word: 'Loang lổ', startsWith: 'L', difficulty: 2 },
  { word: 'Lặng lẽ', startsWith: 'L', difficulty: 2 },
  { word: 'Lao xao', startsWith: 'L', difficulty: 2 },
  { word: 'Lả lướt', startsWith: 'L', difficulty: 2 },
  { word: 'Lêu lổng', startsWith: 'L', difficulty: 2 },
  { word: 'Long lanh', startsWith: 'L', difficulty: 2 },
  { word: 'Lảnh lót', startsWith: 'L', difficulty: 2 },
  { word: 'Lòng thòng', startsWith: 'L', difficulty: 2 },
  // L words - Difficulty 3
  { word: 'Lão luyện', startsWith: 'L', difficulty: 3 },
  { word: 'Lưu lạc', startsWith: 'L', difficulty: 3 },
  { word: 'Lý luận', startsWith: 'L', difficulty: 3 },
  { word: 'Lẫm liệt', startsWith: 'L', difficulty: 3 },
  { word: 'Lịch lãm', startsWith: 'L', difficulty: 3 },
  // Words starting with N
  { word: 'Nắng', startsWith: 'N', difficulty: 1 },
  { word: 'Nước', startsWith: 'N', difficulty: 1 },
  { word: 'Nồi', startsWith: 'N', difficulty: 1 },
  { word: 'Nón', startsWith: 'N', difficulty: 1 },
  { word: 'Nai', startsWith: 'N', difficulty: 1 },
  { word: 'Na', startsWith: 'N', difficulty: 1 },
  { word: 'Nấm', startsWith: 'N', difficulty: 1 },
  { word: 'Nếp', startsWith: 'N', difficulty: 1 },
  { word: 'Nơ', startsWith: 'N', difficulty: 1 },
  { word: 'Năm', startsWith: 'N', difficulty: 1 },
  { word: 'Nét', startsWith: 'N', difficulty: 1 },
  { word: 'Nói', startsWith: 'N', difficulty: 1 },
  { word: 'Nằm', startsWith: 'N', difficulty: 1 },
  { word: 'Nấu', startsWith: 'N', difficulty: 1 },
  { word: 'Ném', startsWith: 'N', difficulty: 1 },
  { word: 'Nâng', startsWith: 'N', difficulty: 1 },
  { word: 'Nếm', startsWith: 'N', difficulty: 1 },
  { word: 'Nuốt', startsWith: 'N', difficulty: 1 },
  { word: 'Nổi', startsWith: 'N', difficulty: 1 },
  { word: 'Nấp', startsWith: 'N', difficulty: 1 },
  { word: 'Né', startsWith: 'N', difficulty: 1 },
  { word: 'Nung', startsWith: 'N', difficulty: 1 },
  { word: 'Nộp', startsWith: 'N', difficulty: 1 },
  { word: 'Nới', startsWith: 'N', difficulty: 1 },
  { word: 'Nén', startsWith: 'N', difficulty: 1 },
  { word: 'Nóng', startsWith: 'N', difficulty: 1 },
  { word: 'Nặng', startsWith: 'N', difficulty: 1 },
  { word: 'Nông', startsWith: 'N', difficulty: 1 },
  { word: 'Non', startsWith: 'N', difficulty: 1 },
  { word: 'No', startsWith: 'N', difficulty: 1 },
  { word: 'Nâu', startsWith: 'N', difficulty: 1 },
  { word: 'Nồng', startsWith: 'N', difficulty: 1 },
  { word: 'Nát', startsWith: 'N', difficulty: 1 },
  { word: 'Nông dân', startsWith: 'N', difficulty: 1 },
  { word: 'Nỗi niềm', startsWith: 'N', difficulty: 1 },
  { word: 'No nê', startsWith: 'N', difficulty: 1 },
  { word: 'Nóng nảy', startsWith: 'N', difficulty: 1 },
  { word: 'Nông nổi', startsWith: 'N', difficulty: 1 },
  { word: 'Năng nổ', startsWith: 'N', difficulty: 1 },
  { word: 'Náo nhiệt', startsWith: 'N', difficulty: 1 },
  { word: 'Nôn nao', startsWith: 'N', difficulty: 1 },
  { word: 'Nao núng', startsWith: 'N', difficulty: 1 },
  { word: 'Niềm vui', startsWith: 'N', difficulty: 1 },
  { word: 'Niềm tin', startsWith: 'N', difficulty: 1 },
  { word: 'Nỗi buồn', startsWith: 'N', difficulty: 1 },
  { word: 'Nỗi khổ', startsWith: 'N', difficulty: 1 },
  { word: 'Nếp nhà', startsWith: 'N', difficulty: 1 },
  { word: 'Nếp sống', startsWith: 'N', difficulty: 1 },
  { word: 'Nội trợ', startsWith: 'N', difficulty: 1 },
  { word: 'Nông thôn', startsWith: 'N', difficulty: 1 },
  { word: 'Nông sản', startsWith: 'N', difficulty: 1 },
  { word: 'Nông trường', startsWith: 'N', difficulty: 1 },
  { word: 'Nuôi dưỡng', startsWith: 'N', difficulty: 1 },
  { word: 'Nuôi nấng', startsWith: 'N', difficulty: 1 },
  { word: 'Nói lắp', startsWith: 'N', difficulty: 1 },
  { word: 'Nói dối', startsWith: 'N', difficulty: 1 },
  { word: 'Nan giải', startsWith: 'N', difficulty: 1 },
  { word: 'Nóng lòng', startsWith: 'N', difficulty: 1 },
  { word: 'Nóng vội', startsWith: 'N', difficulty: 1 },
  { word: 'Náo loạn', startsWith: 'N', difficulty: 1 },
  { word: 'Não nề', startsWith: 'N', difficulty: 1 },
  { word: 'Nức nở', startsWith: 'N', difficulty: 1 },
  { word: 'Non nớt', startsWith: 'N', difficulty: 1 },
  { word: 'Nườm nượp', startsWith: 'N', difficulty: 1 },
  { word: 'Năm tháng', startsWith: 'N', difficulty: 1 },
  { word: 'Năng lực', startsWith: 'N', difficulty: 1 },
  { word: 'Non sông', startsWith: 'N', difficulty: 1 },
  { word: 'Nội dung', startsWith: 'N', difficulty: 1 },
  { word: 'Nước ngoài', startsWith: 'N', difficulty: 1 },
  { word: 'Núi non', startsWith: 'N', difficulty: 1 },
  { word: 'Nảy mầm', startsWith: 'N', difficulty: 1 },
  { word: 'Nắm bắt', startsWith: 'N', difficulty: 1 },
  { word: 'Nấu nướng', startsWith: 'N', difficulty: 1 },
  { word: 'Né tránh', startsWith: 'N', difficulty: 1 },
  { word: 'Níu kéo', startsWith: 'N', difficulty: 1 },
  { word: 'Noi gương', startsWith: 'N', difficulty: 1 },
  { word: 'Nói chuyện', startsWith: 'N', difficulty: 1 },
  { word: 'Nộp bài', startsWith: 'N', difficulty: 1 },
  { word: 'Nặng nhọc', startsWith: 'N', difficulty: 1 },
  { word: 'Nên thơ', startsWith: 'N', difficulty: 1 },
  { word: 'No đủ', startsWith: 'N', difficulty: 1 },
  { word: 'Nóng nực', startsWith: 'N', difficulty: 1 },
  { word: 'Nổi tiếng', startsWith: 'N', difficulty: 1 },
  // N words - Difficulty 1
  { word: 'Náo nức', startsWith: 'N', difficulty: 1 },
  { word: 'Nung nấu', startsWith: 'N', difficulty: 1 },
  { word: 'Nao nao', startsWith: 'N', difficulty: 1 },
  { word: 'Nấn ná', startsWith: 'N', difficulty: 1 },
  { word: 'Năn nỉ', startsWith: 'N', difficulty: 1 },
  { word: 'Nũng nịu', startsWith: 'N', difficulty: 1 },
  { word: 'Nằng nặc', startsWith: 'N', difficulty: 1 },
  { word: 'Nền nếp', startsWith: 'N', difficulty: 1 },
  // Difficulty 2: Sentences for Speaking Practice (Hard Mode)
    { word: 'Lúc lắc liên tục làm lưỡi lung lay lạ lẫm lắm.', startsWith: 'L', difficulty: 2 },
    { word: 'Lúa lên lớp lớp, lòng làng luôn luôn lo liệu lớn.', startsWith: 'L', difficulty: 2 },
    { word: 'Luồng lách lắt léo, lầm lỗi làm lòng lo lắng lạ.', startsWith: 'L', difficulty: 2 },
    { word: 'Lặng lẽ làm lụng, luôn luôn lo lắng làm lụng lẹ.', startsWith: 'L', difficulty: 2 },
    { word: 'Lời nói lưu loát làm lòng luôn luôn lung linh lắm.', startsWith: 'L', difficulty: 2 },
    { word: 'Lũ lụt lên lẹ, làng luôn lo lắng làm lụng lại.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn lành lạnh, lăng lắc làm lỗi lầm lớn lao.', startsWith: 'L', difficulty: 2 },
    { word: 'Lấp lánh lửa lựu, lập lòe lấp ló lưng lửng lầu.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn lo liệu, làm lụng liên tục lạ lẫm luôn.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng lân la lại, lời lẽ luôn luôn làm lụy lòng.', startsWith: 'L', difficulty: 2 },
    { word: 'Năm nay nắng nóng, nông dân nuôi nhiều nai nhỏ nhắn.', startsWith: 'N', difficulty: 2 },
    { word: 'Nô nức nảy nở, nắng nóng nên nó nín nói năng.', startsWith: 'N', difficulty: 2 },
    { word: 'Nông nổi nói năng, nên nó nặng nề nợ nần nữa.', startsWith: 'N', difficulty: 2 },
    { word: 'Nỗ lực nâng niu, nàng nên nói năng nồng nàn nhất.', startsWith: 'N', difficulty: 2 },
    { word: 'Nàng nấu nướng nhanh, nên nó nôn nóng nếm nó ngay.', startsWith: 'N', difficulty: 2 },
    { word: 'Nét mặt nảy nở, nó nên nói năng nhỏ nhẹ nhe.', startsWith: 'N', difficulty: 2 },
    { word: 'Nắng nóng nung nấu, nên nó nằm ngủ nướng nán lại.', startsWith: 'N', difficulty: 2 },
    { word: 'Nơi này náo nức, nên nó nói năng nũng nịu nhiều.', startsWith: 'N', difficulty: 2 },
    { word: 'Năng nổ nâng niu, nên nông dân nuôi nhiều ngan nhỏ.', startsWith: 'N', difficulty: 2 },
    { word: 'Nếu nói năng nặng, nó nên nói năng nhỏ nhẹ này.', startsWith: 'N', difficulty: 2 },
    { word: 'Lúa nếp là lúa nếp làng, lúa lên lớp lớp lòng nàng.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng nói lời lớn, làm lòng nó luôn luôn lo lắng nản.', startsWith: 'N', difficulty: 2 },
    { word: 'Năm nay làm lụng, nông dân luôn luôn lo lắng lúa.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nồng nàn, làm lòng người luôn luôn nở nụ.', startsWith: 'L', difficulty: 2 },
    { word: 'Lên núi lấy nứa, làm lồng nuôi nai nhỏ nói năng.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng lên lấp lánh, lũ nhỏ nôn nóng lội lạch nước.', startsWith: 'N', difficulty: 2 },
    { word: 'Lão nông nâng niu, luôn luôn lo liệu nuôi lợn nái.', startsWith: 'L', difficulty: 2 },
    { word: 'Nếu nói lầm lẫn, nên luyện luôn luôn lời nói này.', startsWith: 'N', difficulty: 2 },
    { word: 'Lòng nàng nôn nóng, nên làm lỗi lầm nặng nề luôn.', startsWith: 'L', difficulty: 2 },
    { word: 'Lúa non nảy lộc, lòng nông dân luôn luôn nôn nao.', startsWith: 'L', difficulty: 2 },
    { word: 'Làm lụng nặng nề, nên lòng luôn lo lắng nợ nần.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng lanh lẹ nấu, nên nồi nước lèo nóng nực lắm.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên lầu lấy nón, nên nàng luôn luôn làm lỗi lâu.', startsWith: 'L', difficulty: 2 },
    { word: 'Nông dân làm lụng, luôn luôn nâng niu lúa nếp non.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói lưu loát, nên nó luôn luôn nổi nênh nhất.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng nên làm lụng, luôn luôn lo lắng nuôi nấng lợn.', startsWith: 'N', difficulty: 2 },
    { word: 'Lòng luôn nồng nàn, lời nói nên luôn luôn lịch lãm.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng lên lóng lánh, nàng nên làm lụng nuôi nai nhỏ.', startsWith: 'N', difficulty: 2 },
    { word: 'Lỗi lầm nặng nề, nên lòng nó luôn luôn lo nghĩ.', startsWith: 'L', difficulty: 2 },
    { word: 'Lúa nếp làng này, nảy lộc luôn luôn làm lòng nức.', startsWith: 'L', difficulty: 2 },
    { word: 'Làm lụng nơi này, luôn luôn nỗ lực nâng năng suất.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn lanh lẹ, nên làm lụng luôn luôn nhanh nhất.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nồng nàn, làm lòng người luôn luôn nể nang.', startsWith: 'L', difficulty: 2 },
    { word: 'Năm nay lúa lên, lòng nông dân luôn luôn nồng nàn.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên núi lấy lá, nên nàng luôn luôn lo lắng lâu.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn nôn nao, nên lời nói luôn luôn lẫn lộn.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng nóng nực lòng, nên lúa non luôn luôn lụi nhanh.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng nơi nao, luôn luôn nên lo liệu nợ nần.', startsWith: 'L', difficulty: 2 },
    { word: 'Lời nói lịch lãm, làm lòng người luôn luôn nể lời.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn nũng nịu, làm lòng nó luôn luôn lo lắng.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên lầu lấy nến, nên nàng luôn luôn làm lỗi lầm.', startsWith: 'L', difficulty: 2 },
    { word: 'Nông dân làm lụng, luôn luôn nỗ lực nuôi lợn nái.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nặng nề, làm lòng người luôn luôn lo lắng.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng lên lộng lẫy, nên lúa nếp nảy lộc luôn luôn.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng nặng nhọc, nên lòng luôn luôn lo lắng nản.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng nên lưu loát, nói năng nên luôn luôn nồng nàn.', startsWith: 'N', difficulty: 2 },
    { word: 'Lòng luôn nồng nhiệt, làm lụng luôn luôn nâng năng suất.', startsWith: 'L', difficulty: 2 },
    { word: 'Lên núi lấy nấm, nên nàng luôn luôn làm lụng lâu.', startsWith: 'L', difficulty: 2 },
    { word: 'Nông dân lân la, luôn luôn nỗ lực nuôi lợn nhỏ.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nôn nóng, làm lòng người luôn luôn lo lỗi.', startsWith: 'L', difficulty: 2 },
    { word: 'Năm nay làm lụng, luôn luôn nỗ lực nâng lúa nếp.', startsWith: 'N', difficulty: 2 },
    { word: 'Lòng nàng lanh lẹ, luôn luôn nâng niu lứa lợn này.', startsWith: 'L', difficulty: 2 },
    { word: 'Lên lầu lấy nệm, nên nàng luôn luôn làm lỗi lâu.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng lên lấp lánh, lòng người luôn luôn nồng nàn lạ.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng năng nổ, nên luôn luôn nảy lộc lúa non.', startsWith: 'L', difficulty: 2 },
    { word: 'Lời nói lưu loát, làm lòng nàng luôn luôn nở nụ.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn nỗ lực, làm lụng luôn luôn nâng năng suất.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên núi lấy nứa, làm lồng nuôi lứa lợn nái này.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn lo lắng, nên lời nói luôn luôn lầm lẫn.', startsWith: 'L', difficulty: 2 },
    { word: 'Nông dân nỗ lực, làm lụng luôn luôn nâng lúa non.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nồng nàn, làm lòng luôn luôn nở nụ cười.', startsWith: 'L', difficulty: 2 },
    { word: 'Năm nay lúa nhiều, lòng nông dân luôn luôn náo nức.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng năng nổ, nên lòng luôn luôn nảy lộc lớn.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn lanh lẹ, nên làm lụng luôn luôn nồng nàn.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên núi lấy nấm, nên nàng luôn luôn lặn lội lâu.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn nôn nao, nên lời nói luôn luôn nồng nàn.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng lên lấp lánh, nên lúa nếp luôn luôn nảy lộc.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng nặng nề, nên luôn luôn nỗ lực nâng lên.', startsWith: 'L', difficulty: 2 },
    { word: 'Lời nói lưu loát, làm lòng người luôn luôn nể lời.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn nỗ lực, luôn luôn làm lụng nâng năng suất.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên núi lấy nứa, nên luôn luôn làm lụng nặng nề.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn nồng nàn, nên lời nói luôn luôn lịch lãm.', startsWith: 'L', difficulty: 2 },
    { word: 'Nông dân làm lụng, luôn luôn nỗ lực nuôi lợn con.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nôn nóng, làm lòng người luôn luôn lo lắng.', startsWith: 'L', difficulty: 2 },
    { word: 'Năm nay làm lụng, luôn luôn nỗ lực nâng lúa này.', startsWith: 'N', difficulty: 2 },
    { word: 'Lòng nàng lanh lẹ, luôn luôn nâng niu lứa lợn nhỏ.', startsWith: 'L', difficulty: 2 },
    { word: 'Lên lầu lấy nệm, nên nàng luôn luôn làm lụng lâu.', startsWith: 'L', difficulty: 2 },
    { word: 'Nắng lên lấp lánh, lòng luôn luôn nồng nàn làm lụng.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng năng nổ, nên luôn luôn nảy lộc lúa nếp.', startsWith: 'L', difficulty: 2 },
    { word: 'Lời nói lưu loát, làm lòng nàng luôn luôn nồng nàn.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn nỗ lực, làm lụng luôn luôn nâng năng lực.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên núi lấy nấm, nên luôn luôn lặn lội làm lụng.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn lo lắng, nên lời nói luôn luôn lầm lỗi.', startsWith: 'L', difficulty: 2 },
    { word: 'Nông dân nỗ lực, làm lụng luôn luôn nâng lúa nếp.', startsWith: 'N', difficulty: 2 },
    { word: 'Lời nói nồng nàn, làm lòng người luôn luôn nở nụ.', startsWith: 'L', difficulty: 2 },
    { word: 'Năm nay lúa nếp, lòng nông dân luôn luôn náo nức.', startsWith: 'N', difficulty: 2 },
    { word: 'Làm lụng năng nổ, nên lòng luôn luôn nảy lộc mới.', startsWith: 'L', difficulty: 2 },
    { word: 'Nàng luôn lanh lẹ, nên làm lụng luôn luôn nồng ấm.', startsWith: 'N', difficulty: 2 },
    { word: 'Lên núi lấy nứa, nên luôn luôn làm lụng nặng nhọc.', startsWith: 'L', difficulty: 2 },
    { word: 'Lòng luôn nồng nhiệt, luôn luôn nỗ lực luyện lời nói.', startsWith: 'L', difficulty: 2 },
];

const COMMUNICATION_QUESTIONS: CommunicationQuestion[] = [
    { hint: 'Chất lỏng trong suốt, không màu, không mùi, dùng để uống.', answer: 'Nước' },
    { hint: 'Cái chum to bằng sành, ngày xưa thường dùng để chứa nước mưa.', answer: 'Lu' },
    { hint: 'Con vật thần thoại, đầu sư tử, có sừng, thường múa vào dịp Trung thu.', answer: 'Lân' },
    { hint: 'Dụng cụ ăn uống có nhiều răng nhọn, thường đi đôi với dao hoặc thìa.', answer: 'Nĩa' },
    { hint: 'Đồ vật bằng đồng, dùng để đốt trầm hương trên bàn thờ.', answer: 'Lư' },
    { hint: 'Phần phía sau của cơ thể người, nằm giữa cổ và mông.', answer: 'Lưng' },
    { hint: 'Con vật nuôi trong nhà, có cái mũi lớn, kêu eng éc.', answer: 'Lợn' },
    { hint: 'Cái nồi nhỏ làm bằng đất nung, thường dùng để kho cá, kho thịt.', answer: 'Niêu' },
    { hint: 'Loại gạo rất dẻo, thường dùng để nấu xôi hoặc làm bánh chưng.', answer: 'Nếp' },
    { hint: 'Vết hằn, gấp trên quần áo hoặc trên da người già.', answer: 'Nếp' },
    { hint: 'Một loại cây giống cây tre nhưng thân mỏng hơn, dùng để đan lát.', answer: 'Nứa' },
    { hint: 'Đồ vật che mặt, thường dùng trong lễ hội hoá trang.', answer: 'Nạ' },
    { hint: 'Một khu vực dân cư ở nông thôn, nhỏ hơn phố.', answer: 'Làng' },
    { hint: 'Chỉ cảm giác mệt mỏi, uể oải, không muốn làm gì.', answer: 'Lười' },
    { hint: 'Vòng kim loại bao quanh bánh xe.', answer: 'Niềng' },
    { hint: 'Giường nhỏ cho em bé có thành cao để khỏi ngã.', answer: 'Nôi' },
    { hint: 'Số tiền nhận được thêm khi gửi tiền tiết kiệm hoặc cho vay.', answer: 'Lãi' },
    { hint: 'Tiền mừng tuổi được đựng trong phong bao màu đỏ vào dịp Tết.', answer: 'Lì xì' },
    { hint: 'Dụng cụ trong nhà bếp thường dùng để nấu cơm, nấu canh.', answer: 'Nồi' },
    { hint: 'Bộ phận quan trọng nhất nằm trong đầu, dùng để suy nghĩ và điều khiển cơ thể.', answer: 'Não' },
    { hint: 'Khi làm sai một việc gì đó, bạn đã mắc phải điều này.', answer: 'Lỗi' },
    { hint: 'Đơn vị thời gian có mười hai tháng.', answer: 'Năm' },
    { hint: 'Món ăn làm từ thịt lợn xay, gói trong lá chuối, có vị chua.', answer: 'Nem' },
    { hint: 'Dụng cụ dùng để đội trên đầu che mưa, che nắng.', answer: 'Nón' },
    { hint: 'Có màu đỏ, rất nóng, dùng để nấu chín thức ăn.', answer: 'Lửa' },
    { hint: 'Một loại gỗ rất quý, cứng và nặng, thường dùng làm cột nhà.', answer: 'Lim' },
    { hint: 'Đồ vật dùng để chứa nước, cắm hoa, thường làm bằng gốm sứ.', answer: 'Lọ' },
    { hint: 'Ánh sáng và hơi nóng từ mặt trời chiếu xuống.', answer: 'Nắng' },
    { hint: 'Con đường nhỏ để đi lại.', answer: 'Lối' },
    { hint: 'Đồ vật dùng để thắt quanh eo giữ cho quần không bị tuột.', answer: 'Nịt' },
    { hint: 'Một loại củ, thường được luộc hoặc rang ăn rất bùi.', answer: 'Lạc' },
    { hint: 'Dụng cụ có nhiều mắt nhỏ, dùng để bắt cá.', answer: 'Lưới' },
    { hint: 'Lời nói, câu hát trong một bài hát.', answer: 'Lời' },
    { hint: 'Sợi dùng để đan áo, khăn cho ấm vào mùa đông.', answer: 'Len' },
    { hint: 'Thanh tre mỏng, dùng để đan rổ, rá hoặc làm khung diều.', answer: 'Nan' },
    { hint: 'Cái chuông nhỏ, lắc kêu leng keng.', answer: 'Linh' },
    { hint: 'Loại quả hình chuông, vỏ xanh hoặc vàng, ăn ngọt và mát.', answer: 'Lê' },
    { hint: 'Dụng cụ để hỗ trợ người bị đau chân khi đi lại.', answer: 'Nạng' },
    { hint: 'Vật dụng làm bằng tre hoặc gỗ, dùng để nhốt gà, chim.', answer: 'Lồng' },
    { hint: 'Bề mặt phẳng dưới chân trong một căn nhà.', answer: 'Nền' },
    { hint: 'Con lợn cái chuyên dùng để sinh sản.', answer: 'Nái' },
    { hint: 'Cây tre cao được dựng lên trước sân nhà vào ngày Tết để xua đuổi tà ma.', answer: 'Nêu' },
    { hint: 'Tấm lót dày và êm, dùng để trải trên giường cho dễ ngủ.', answer: 'Nệm' },
    { hint: 'Chất độc trong răng hoặc đuôi của một số loài vật như rắn, ong.', answer: 'Nọc' },
    { hint: 'Tình trạng hỗn loạn, mất trật tự.', answer: 'Loạn' },
    { hint: 'Tấm mỏng đặt bên trong để che chắn hoặc làm êm.', answer: 'Lót' },
    { hint: 'Đơn vị đo thể tích chất lỏng, bằng một ngàn mi-li-lít.', answer: 'Lít' },
    { hint: 'Bộ phận bằng cao su của bánh xe.', answer: 'Lốp' },
    { hint: 'Một nghi thức trang trọng, ví dụ như lễ khai giảng, lễ cưới.', answer: 'Lễ' },
    { hint: 'Dụng cụ có nhiều răng, dùng để chải cho tóc suôn mượt.', answer: 'Lược' },
    { hint: 'Ngôi nhà tạm làm bằng vải, có thể dựng lên và gấp lại khi đi cắm trại.', answer: 'Lều' },
    { hint: 'Loại quả mọc thành chùm, có màu xanh hoặc tím, có thể dùng để ăn hoặc làm rượu vang.', answer: 'Nho' },
    { hint: 'Loại quả nhỏ, màu đỏ sẫm, có vị chua ngọt, hay mọc ở miền Bắc.', answer: 'Lý' },
    { hint: 'Một trong bốn hướng chính, ngược với hướng Bắc.', answer: 'Nam' },
    { hint: 'Một loại nhạc cụ bằng đồng, gồm hai cái úp vào nhau tạo ra tiếng "xoèng".', answer: 'Nao' },
    { hint: 'Tập hợp các học sinh cùng học chung một phòng, một cô giáo.', answer: 'Lớp' },
    { hint: 'Bó giẻ hoặc vải vụn dùng để lau chùi.', answer: 'Nùi' },
    { hint: 'Dụng cụ làm bằng tre, úp xuống nước để bắt cá, tôm.', answer: 'Nơm' },
    { hint: 'Chỉ hành động nói dối, không trung thực.', answer: 'Lừa' },
    { hint: 'Loại quả có nhiều mắt tròn, thịt trắng và hạt đen.', answer: 'Na' },
    { hint: 'Vật trang trí làm bằng vải, được thắt lại đẹp mắt, thường cài trên tóc hoặc quần áo.', answer: 'Nơ' },
    { hint: 'Vũ khí cán dài, có mũi nhọn ở đầu, dùng để phóng đi.', answer: 'Lao' },
    { hint: 'Số không chia hết cho 2, ví dụ như 1, 3, 5.', answer: 'Lẻ' },
    { hint: 'Sợi tre mỏng, dẻo, dùng để gói bánh chưng.', answer: 'Lạt' },
    { hint: 'Khí chất, tính cách của một người.', answer: 'Nết' },
    { hint: 'Cây lương thực chính ở Việt Nam, hạt dùng để nấu cơm.', answer: 'Lúa' },
    { hint: 'Bài văn dài để trình bày một ý kiến, quan điểm về một vấn đề.', answer: 'Luận' },
    { hint: 'Ống kim loại của khẩu súng.', answer: 'Nòng' },
    { hint: 'Phần vỉa hè, mép của con đường.', answer: 'Lề' },
    { hint: 'Bông hoa khi còn chưa nở hé ra.', answer: 'Nụ' },
    { hint: 'Khoản tiền vay của người khác và phải có trách nhiệm trả lại.', answer: 'Nợ' },
    { hint: 'Đường vạch ra khi viết chữ hoặc vẽ tranh.', answer: 'Nét' },
    { hint: 'Loại vải rất mịn và mỏng, được dệt từ tơ của con tằm.', answer: 'Lụa' },
    { hint: 'Một loại chữ viết cổ của người Việt.', answer: 'Nôm' },
    { hint: 'Răng sắc và nhọn của một số loài vật ăn thịt như hổ, chó sói.', answer: 'Nanh' },
    { hint: 'Thiết bị dùng để phát ra âm thanh cho to hơn.', answer: 'Loa' },
    { hint: 'Cơn gió xoáy rất mạnh, có thể cuốn bay mọi thứ.', answer: 'Lốc' },
    { hint: 'Cảm giác bụng đã đầy, không muốn ăn nữa.', answer: 'No' },
    { hint: 'Nơi dùng để nướng bánh hoặc nung gạch, gốm.', answer: 'Lò' },
    { hint: 'Vật làm bằng sáp, có bấc ở giữa, dùng để thắp sáng.', answer: 'Nến' },
    { hint: 'Bộ phận quan trọng trên cây, có màu xanh giúp cây quang hợp.', answer: 'Lá' },
    { hint: 'Màu xanh da trời đậm.', answer: 'Lam' },
    { hint: 'Không phải cây, không có lá, hay mọc ở nơi ẩm ướt, có loại ăn được.', answer: 'Nấm' },
    { hint: 'Con vật hiền lành sống trong rừng, có sừng nhiều nhánh, chạy rất nhanh.', answer: 'Nai' },
    { hint: 'Lĩnh vực chuyên môn hoặc hoạt động.', answer: 'Lĩnh' },
    { hint: 'Hiện tượng da bị khô và rạn ra khi trời hanh, lạnh.', answer: 'Nẻ' },
    { hint: 'Món ăn làm từ bột mì, có hình ống cong hoặc xoắn.', answer: 'Nui' },
    { hint: 'Phần thịt màu hồng trong miệng, bao quanh chân răng.', answer: 'Lợi' },
    { hint: 'Vật nhỏ, tròn, dùng để cài áo, quần cho khỏi tuột.', answer: 'Nút' },
    { hint: 'Từ dùng để chỉ một người đàn ông lớn tuổi, có râu tóc bạc phơ.', answer: 'Lão' },
    { hint: 'Tiền công trả cho người lao động hàng tháng.', answer: 'Lương' },
    { hint: 'Đường rạn, vỡ trên bề mặt một vật gì đó như tường, bát đĩa.', answer: 'Nứt' },
    { hint: 'Giọt nước chảy ra từ mắt khi buồn hoặc khi vui.', answer: 'Lệ' },
    { hint: 'Bụi cây rậm rạp.', answer: 'Lùm' },
    { hint: 'Người phục vụ trong quân đội, cầm súng bảo vệ tổ quốc.', answer: 'Lính' },
    { hint: 'Tiếng nổ rất to trên trời khi có sấm sét.', answer: 'Lôi' },
    { hint: 'Vỏ đồ hộp bằng kim loại mỏng.', answer: 'Lon' },
    { hint: 'Cuốn sổ hoặc tờ giấy để xem ngày, tháng, năm.', answer: 'Lịch' },
    { hint: 'Bộ phận trong miệng, dùng để nếm và phát âm.', answer: 'Lưỡi' },
    { hint: 'Tổ quốc, đất nước nơi mình sinh sống.', answer: 'Nước' },
    { hint: 'Món ăn cuốn bằng bánh tráng, có nhân thịt và rau.', answer: 'Nem' },
    { hint: 'Thường có mũ và thân, mọc lên từ đất ẩm, có loại ăn được như nấm rơm.', answer: 'Nấm' }
];

// =================================================================
// HELPER COMPONENTS & FUNCTIONS
// =================================================================
const BackIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"></path>
    </svg>
);

const ClockIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"></path>
    </svg>
);

const MicrophoneIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.58 14.86 14.48 17 12 17s-4.58-2.14-4.93-5.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.42 3.01 2.99 5.36 5.91 5.78V20H9v2h6v-2h-2v-2.08c2.92-.42 5.49-2.77 5.91-5.78.01-.6-.39-1.14-1-1.14z"></path>
    </svg>
);

const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

const StarIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"></path>
    </svg>
);

const SunIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="25" fill="#FFD700"/>
        <line x1="50" y1="10" x2="50" y2="20" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="50" y1="80" x2="50" y2="90" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="10" y1="50" x2="20" y2="50" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="80" y1="50" x2="90" y2="50" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="21.7" y1="21.7" x2="28.8" y2="28.8" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="71.2" y1="71.2" x2="78.3" y2="78.3" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="21.7" y1="78.3" x2="28.8" y2="71.2" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
        <line x1="71.2" y1="28.8" x2="78.3" y2="21.7" stroke="#FFD700" strokeWidth="4" strokeLinecap="round"/>
    </svg>
);

const TrophyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor"><path d="M20.2,6H22V3H2v3h1.8c0.4,2.2,2.3,4,4.7,4s4.3-1.8,4.7-4h1.6c0.4,2.2,2.3,4,4.7,4S19.8,8.2,20.2,6z M12,11 c-1.7,0-3-1.3-3-3s1.3-3,3-3s3,1.3,3,3S13.7,11,12,11z M12,7c-0.6,0-1,0.4-1,1s0.4,1,1,1s1-0.4,1-1S12.6,7,12,7z M21,13 c-1.1,0-2,0.9-2,2v5H5v-5c0-1.1-0.9-2-2-2s-2,0.9-2,2v6c0,1.1,0.9,2,2,2h18c1.1,0,2-0.9,2-2v-6C23,13.9,22.1,13,21,13z"/></svg>
);

const SpeakerIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"></path>
    </svg>
);

// =================================================================
// HELPER FUNCTIONS for Gemini TTS
// =================================================================
function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


// =================================================================
// COMPONENT: WelcomeScreen (replaces Login and GameMenu)
// =================================================================
const WelcomeScreen: React.FC<{
    playerName: string | null;
    onLogin: (name: string) => void;
    onLogout: () => void;
    onSelect: (mode: 'listening' | 'speaking' | 'communication') => void;
}> = ({ playerName, onLogin, onLogout, onSelect }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onLogin(name.trim());
        }
    };

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 animate-fade-in">
            {/* Player Name Section */}
            {!playerName ? (
                <div className="text-center mb-8">
                    <SunIcon className="w-20 h-20 mx-auto text-yellow-400 mb-2" />
                    <h2 className="text-2xl font-extrabold text-indigo-800">Chào mừng em!</h2>
                    <p className="text-slate-600 mt-1 font-semibold">Hãy nhập tên để bắt đầu nhé.</p>
                    <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tên của em"
                            className="w-full max-w-xs px-4 py-2.5 text-lg border-2 border-slate-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 transition"
                            autoFocus
                            maxLength={20}
                        />
                        <button
                            type="submit"
                            disabled={!name.trim()}
                            className="w-full sm:w-auto py-3 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:scale-100"
                        >
                            Bắt đầu
                        </button>
                    </form>
                </div>
            ) : (
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-extrabold text-indigo-800">Chọn chế độ luyện tập</h2>
                    <button onClick={onLogout} className="text-sm font-semibold text-indigo-600 hover:underline bg-white/50 py-1 px-3 rounded-full">Đổi người chơi</button>
                </div>
            )}

            {/* Game Mode Selection */}
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 transition-opacity duration-500 ${!playerName ? 'opacity-40 pointer-events-none' : ''}`}>
                <button
                    onClick={() => onSelect('listening')}
                    disabled={!playerName}
                    className="p-6 text-left rounded-2xl shadow-lg transition-all transform hover:scale-105 focus:outline-none bg-gradient-to-br from-blue-500 to-indigo-600 focus:ring-4 focus:ring-indigo-300 text-white disabled:cursor-not-allowed"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">🎧</span>
                        <div>
                            <h3 className="text-2xl font-bold">Luyện Nghe L/N</h3>
                            <p className="mt-1 text-white/90">Nghe và phân biệt các từ bắt đầu bằng L và N.</p>
                        </div>
                    </div>
                </button>
                <button
                    onClick={() => onSelect('speaking')}
                    disabled={!playerName}
                    className="p-6 text-left rounded-2xl shadow-lg transition-all transform hover:scale-105 focus:outline-none bg-gradient-to-br from-pink-500 to-rose-600 focus:ring-4 focus:ring-rose-300 text-white disabled:cursor-not-allowed"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">🎙️</span>
                        <div>
                            <h3 className="text-2xl font-bold">Luyện Nói L/N</h3>
                            <p className="mt-1 text-white/90">Đọc to và nhận phản hồi từ AI.</p>
                        </div>
                    </div>
                </button>
                <button
                    onClick={() => onSelect('communication')}
                    disabled={!playerName}
                    className="p-6 text-left rounded-2xl shadow-lg transition-all transform hover:scale-105 focus:outline-none bg-gradient-to-br from-amber-500 to-orange-600 focus:ring-4 focus:ring-orange-300 text-white md:col-span-2 disabled:cursor-not-allowed"
                >
                    <div className="flex items-center gap-4">
                        <span className="text-4xl">💡</span>
                        <div>
                            <h3 className="text-2xl font-bold">Luyện Giao tiếp</h3>
                            <p className="mt-1 text-white/90">Đoán từ qua gợi ý và câu đố của AI.</p>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
};

// =================================================================
// COMPONENT: DifficultySelector (from components/DifficultySelector.tsx)
// =================================================================
const DifficultyButton: React.FC<{
    icon: string;
    title: string;
    description: string;
    bgColor: string;
    onClick: () => void;
    isSelected: boolean;
}> = ({ icon, title, description, bgColor, onClick, isSelected }) => (
    <button
        onClick={onClick}
        className={`w-full p-6 text-left rounded-2xl shadow-lg transition-all transform hover:scale-105 focus:outline-none ${bgColor} ${isSelected ? 'ring-4 ring-white ring-opacity-75' : ''}`}
    >
        <div className="flex items-center gap-4">
            <span className="text-4xl">{icon}</span>
            <div>
                <h3 className="text-2xl font-bold text-white">{title}</h3>
                <p className="mt-1 text-white/90">{description}</p>
            </div>
        </div>
    </button>
);

const ListeningGameSetup: React.FC<{ 
    playerName: string; 
    onStartGame: (difficulty: 'easy' | 'hard', numQuestions: number) => void; 
    onLogout: () => void; 
    onViewLeaderboard: () => void; 
    onBack: () => void;
    voices: SpeechSynthesisVoice[];
    selectedVoiceURI: string | null;
    onVoiceChange: (uri: string) => void;
}> = ({ playerName, onStartGame, onLogout, onViewLeaderboard, onBack, voices, selectedVoiceURI, onVoiceChange }) => {
  const [difficulty, setDifficulty] = useState<'easy' | 'hard' | null>(null);
  const [numQuestions, setNumQuestions] = useState<number>(10);
  
  const allWordsCount = WORD_LIST.filter(w => w.difficulty === 1).length;
  const getAvailableQuestionCounts = (): number[] => {
      const counts = [6, 10, 20, 30, 50];
      return counts.filter(c => c < allWordsCount);
  };
  
  const availableQuestionCounts = getAvailableQuestionCounts();

  const handleDifficultySelect = (selected: 'easy' | 'hard') => {
    setDifficulty(selected);
    if (!availableQuestionCounts.includes(numQuestions)) {
        setNumQuestions(10);
    }
  };
  
  const handleStart = () => {
    if(difficulty) {
        onStartGame(difficulty, numQuestions);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 animate-fade-in">
      <div className="flex justify-between items-start mb-6">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline mb-2"><BackIcon className="w-4 h-4" /> Về menu chính</button>
          <h2 className="text-2xl font-bold text-slate-800">Luyện Nghe L/N</h2>
        </div>
        <button onClick={onLogout} className="text-sm font-semibold text-indigo-600 hover:underline bg-white/50 py-1 px-3 rounded-full">Đổi người chơi</button>
      </div>
      
      <div className="space-y-6">
        <div>
            <h3 className="font-bold text-slate-700 mb-3 text-lg">1. Chọn độ khó:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <DifficultyButton 
                   icon="🌱"
                   title="Dễ"
                   description="Từ ngữ đơn giản, quen thuộc."
                   bgColor="bg-gradient-to-br from-lime-500 to-green-600 focus:ring-lime-300"
                   onClick={() => handleDifficultySelect('easy')}
                   isSelected={difficulty === 'easy'}
               />
               <DifficultyButton 
                   icon="🚀"
                   title="Khó"
                   description="Nghe 1 lần, 3 giây trả lời."
                   bgColor="bg-gradient-to-br from-red-500 to-rose-600 focus:ring-rose-300"
                   onClick={() => handleDifficultySelect('hard')}
                   isSelected={difficulty === 'hard'}
               />
            </div>
        </div>
        
        {difficulty && (
            <div className="animate-fade-in">
                <h3 className="font-bold text-slate-700 mb-3 text-lg">2. Chọn số câu:</h3>
                <div className="flex flex-wrap gap-3">
                    {availableQuestionCounts.map(count => (
                        <button key={count} onClick={() => setNumQuestions(count)} className={`px-5 py-2 rounded-full font-bold transition-all transform hover:scale-105 ${numQuestions === count ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>{count} câu</button>
                    ))}
                </div>
            </div>
        )}

        {voices.length > 0 && (
             <div className="animate-fade-in">
                <h3 className="font-bold text-slate-700 mb-3 text-lg">3. Chọn giọng đọc:</h3>
                <select 
                    value={selectedVoiceURI || ''} 
                    onChange={(e) => onVoiceChange(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition-all font-medium"
                >
                    {voices.filter(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('microsoft')).length > 0 && (
                        <optgroup label="Tiếng Việt - Đề xuất (Microsoft)">
                            {voices.filter(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('microsoft')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                    {voices.filter(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('google') && !v.name.toLowerCase().includes('microsoft')).length > 0 && (
                        <optgroup label="Tiếng Việt - Google">
                            {voices.filter(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('google') && !v.name.toLowerCase().includes('microsoft')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                    {voices.filter(v => v.lang.startsWith('vi') && !v.name.toLowerCase().includes('microsoft') && !v.name.toLowerCase().includes('google')).length > 0 && (
                        <optgroup label="Tiếng Việt - Khác">
                            {voices.filter(v => v.lang.startsWith('vi') && !v.name.toLowerCase().includes('microsoft') && !v.name.toLowerCase().includes('google')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name}
                                </option>
                            ))}
                        </optgroup>
                    )}
                    {voices.filter(v => !v.lang.startsWith('vi')).length > 0 && (
                        <optgroup label="Ngôn ngữ khác">
                            {voices.filter(v => !v.lang.startsWith('vi')).map(voice => (
                                <option key={voice.voiceURI} value={voice.voiceURI}>
                                    {voice.name} ({voice.lang})
                                </option>
                            ))}
                        </optgroup>
                    )}
                </select>
                <p className="text-sm text-slate-500 mt-2 italic">
                    * Mẹo: Các giọng đọc của Microsoft thường tự nhiên hơn.
                </p>
            </div>
        )}
      </div>

      <div className="mt-8 flex flex-col sm:flex-row gap-4">
        <button
            onClick={handleStart}
            disabled={!difficulty}
            className="w-full flex-1 py-4 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed disabled:scale-100"
        >
          Bắt đầu
        </button>
        <button
            onClick={onViewLeaderboard}
            className="w-full sm:w-auto py-4 px-6 bg-white text-rose-700 rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-lg"
        >
          Bảng xếp hạng
        </button>
      </div>
    </div>
  );
};


// =================================================================
// COMPONENT: Scoreboard (from components/Scoreboard.tsx)
// =================================================================
const Scoreboard: React.FC<{ correct: number; total: number; elapsedTime: number; }> = ({ correct, total, elapsedTime }) => {
  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-4 flex-grow flex justify-around items-center text-slate-700">
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-600">Điểm số</h2>
        <div className="text-3xl font-extrabold text-indigo-700">
          {correct} / {total}
        </div>
      </div>
      <div className="border-l border-slate-300 h-12"></div>
      <div className="text-center">
        <h2 className="text-lg font-bold text-slate-600">Thời gian</h2>
        <div className="flex items-center gap-2 text-3xl font-extrabold text-indigo-700">
          <ClockIcon className="w-7 h-7" />
          <span>{formatTime(elapsedTime)}</span>
        </div>
      </div>
    </div>
  );
};


// =================================================================
// COMPONENT: WordCard (from components/WordCard.tsx)
// =================================================================
const Confetti: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameId = useRef<number>();

    const draw = useCallback((ctx: CanvasRenderingContext2D, particles: any[]) => {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        particles.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.opacity;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.5);
            ctx.restore();
        });
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        
        const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50', '#8bc344', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800', '#ff5722'];
        const numParticles = 200;
        let particles: any[] = [];
        for (let i = 0; i < numParticles; i++) {
            particles.push({
                x: canvas.width / 2,
                y: canvas.height,
                vx: (Math.random() - 0.5) * 15 * dpr,
                vy: Math.random() * -30 * dpr - (10 * dpr),
                size: (Math.random() * 10 + 5) * dpr,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.2,
                color: colors[Math.floor(Math.random() * colors.length)],
                opacity: 1,
            });
        }

        let animationStartTime: number | null = null;
        const animationDuration = 4000;

        const animate = (timestamp: number) => {
            if (!animationStartTime) animationStartTime = timestamp;
            const elapsedTime = timestamp - animationStartTime;
            let activeParticles = 0;
            particles.forEach(p => {
                p.vy += 0.5 * dpr; // gravity
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotationSpeed;
                if (elapsedTime > animationDuration * 0.7) p.opacity -= 0.02;
                if (p.opacity > 0) activeParticles++;
            });
            draw(ctx, particles);
            if (elapsedTime < animationDuration && activeParticles > 0) {
                animationFrameId.current = requestAnimationFrame(animate);
            } else {
                onComplete();
            }
        };
        animationFrameId.current = requestAnimationFrame(animate);
        return () => { if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current); };
    }, [draw, onComplete]);

    return <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none z-50" />;
};

const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;
const playCorrectSound = () => {
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(523.25, now);
  oscillator.frequency.exponentialRampToValueAtTime(1046.50, now + 0.4);
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.4);
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.5);
};
const playIncorrectSound = () => {
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  if (!audioContext) return;
  const now = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(164.81, now);
  oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.2);
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
  gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.3);
};

const WordCard: React.FC<{
    word: PracticeWord;
    onCorrect: () => void;
    onIncorrect: () => void;
    onNext: () => void;
    isLastWord: boolean;
    difficulty: 'easy' | 'hard';
    isSpeaking: boolean;
    onSpeak: (text: string, isHard: boolean) => void;
    voices: SpeechSynthesisVoice[];
    selectedVoiceURI: string | null;
    onVoiceChange: (uri: string) => void;
    speechRate: number;
    onSpeechRateChange: (rate: number) => void;
}> = ({ word, onCorrect, onIncorrect, onNext, isLastWord, difficulty, isSpeaking, onSpeak, voices, selectedVoiceURI, onVoiceChange, speechRate, onSpeechRateChange }) => {
  const [guess, setGuess] = useState<'L' | 'N' | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3);
  const [showConfetti, setShowConfetti] = useState(false);
  const timerRef = useRef<number | null>(null);

  const handleTimesUp = useCallback(() => {
    if (isRevealed) return;
    setIsRevealed(true);
    playIncorrectSound();
    onIncorrect();
  }, [isRevealed, onIncorrect]);

  const speakWord = useCallback(() => {
      onSpeak(word.word, difficulty === 'hard');
  }, [word, onSpeak, difficulty]);

  useEffect(() => {
    if (difficulty === 'hard' && !isRevealed) {
        timerRef.current = window.setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    handleTimesUp();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [difficulty, isRevealed, handleTimesUp]);
  
  useEffect(() => {
    const timer = setTimeout(() => speakWord(), 100);
    return () => { 
        clearTimeout(timer);
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    };
  }, [speakWord]);
  
  const handleGuess = (selected: 'L' | 'N') => {
    if (isRevealed) return;
    setGuess(selected);
    setIsRevealed(true);
    if (selected === word.startsWith) {
      playCorrectSound();
      setShowConfetti(true);
      onCorrect();
    } else {
      playIncorrectSound();
      onIncorrect();
    }
  };

  const isCorrect = guess === word.startsWith;
  const getButtonClass = (letter: 'L' | 'N', baseClass: string) => {
    if (!isRevealed) return `${baseClass} text-white transform hover:-translate-y-1 hover:shadow-2xl focus:ring-4`;
    if (letter === word.startsWith) return "bg-green-500 text-white ring-4 ring-white/50";
    if (letter === guess) return "bg-red-500 text-white";
    return "bg-slate-300 text-slate-500 cursor-not-allowed opacity-80";
  };
  
  const viMicrosoftVoices = voices.filter(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('microsoft'));
  const viGoogleVoices = voices.filter(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('google') && !v.name.toLowerCase().includes('microsoft'));
  const viOtherVoices = voices.filter(v => v.lang.startsWith('vi') && !v.name.toLowerCase().includes('microsoft') && !v.name.toLowerCase().includes('google'));
  const nonViVoices = voices.filter(v => !v.lang.startsWith('vi'));
  
  return (
    <div className="bg-white/90 rounded-3xl shadow-2xl p-6 md:p-8 transition-all duration-500 ease-in-out">
        {showConfetti && <Confetti onComplete={() => setShowConfetti(false)} />}
        {difficulty === 'hard' && !isRevealed && (
            <div className="w-full bg-slate-200 rounded-full h-3.5 mb-4 shadow-inner">
                <div
                    className="bg-gradient-to-r from-amber-400 to-orange-500 h-3.5 rounded-full"
                    style={{ width: `${(timeLeft / 3) * 100}%`, transition: timeLeft === 3 ? 'none' : 'width 1s linear' }}
                ></div>
            </div>
        )}
      <div className="flex flex-col items-center">
        <button onClick={speakWord} disabled={isSpeaking || difficulty === 'hard'} className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-yellow-400 text-yellow-900 flex items-center justify-center shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-yellow-300 disabled:bg-yellow-300 disabled:cursor-wait disabled:scale-100" aria-label="Nghe lại từ">
          <SpeakerIcon className={`w-14 h-14 md:w-16 md:h-16 ${isSpeaking ? 'animate-pulse' : ''}`} />
        </button>
        <div className="mt-4 text-center">
          <p className="text-slate-500 font-semibold">Bấm vào loa để nghe từ</p>
          <div className="mt-4 w-full max-w-lg mx-auto">
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <div>
                    <label htmlFor="voice-select" className="text-sm text-slate-600 mr-2 font-bold">Giọng đọc:</label>
                    <select id="voice-select" value={selectedVoiceURI || ''} onChange={(e) => onVoiceChange(e.target.value)} className="rounded-lg border-slate-300 shadow-sm focus:border-indigo-400 focus:ring focus:ring-indigo-300 focus:ring-opacity-50 text-sm py-1.5 px-2 font-semibold" aria-label="Chọn giọng đọc" disabled={voices.length === 0}>
                         {voices.length > 0 ? (
                          <>
                            {viMicrosoftVoices.length > 0 && (
                                <optgroup label="Tiếng Việt - Đề xuất (Microsoft)">
                                    {viMicrosoftVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>
                                    ))}
                                </optgroup>
                            )}
                            {viGoogleVoices.length > 0 && (
                                <optgroup label="Tiếng Việt - Google">
                                    {viGoogleVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>
                                    ))}
                                </optgroup>
                            )}
                            {viOtherVoices.length > 0 && (
                                <optgroup label="Tiếng Việt - Khác">
                                    {viOtherVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name}</option>
                                    ))}
                                </optgroup>
                            )}
                            {nonViVoices.length > 0 && (
                                <optgroup label="Ngôn ngữ khác">
                                    {nonViVoices.map(voice => (
                                        <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>
                                    ))}
                                </optgroup>
                            )}
                          </>
                        ) : (
                          <option>Đang tải giọng đọc...</option>
                        )}
                    </select>
                </div>
                {difficulty !== 'hard' && (
                  <div>
                      <label htmlFor="speed-select" className="text-sm text-slate-600 mr-2 font-bold">Tốc độ:</label>
                      <select
                          id="speed-select"
                          value={speechRate}
                          onChange={(e) => onSpeechRateChange(Number(e.target.value))}
                          className="rounded-lg border-slate-300 shadow-sm focus:border-indigo-400 focus:ring focus:ring-indigo-300 focus:ring-opacity-50 text-sm py-1.5 px-2 font-semibold"
                          aria-label="Chọn tốc độ đọc"
                      >
                          <option value="0.5">Rất chậm</option>
                          <option value="0.65">Chậm</option>
                          <option value="0.8">Vừa</option>
                          <option value="1.0">Nhanh</option>
                      </select>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
      {isRevealed && (
         <div className="mt-8 flex flex-col items-center justify-center gap-4 w-full animate-fade-in">
            <div className={`text-center p-4 rounded-xl w-full ${guess !== null && isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                <p className={`font-bold text-2xl mb-1 ${guess !== null && isCorrect ? 'text-green-800' : 'text-red-800'}`}>{guess === null ? 'Hết giờ!' : (isCorrect ? 'Chính xác!' : 'Chưa đúng!')}</p>
                <p className="text-6xl md:text-7xl font-extrabold tracking-wider text-indigo-800">{word.word}</p>
            </div>
        </div>
      )}
      <div className="mt-8">
        {!isRevealed ? (
            <div className="grid grid-cols-2 gap-4 md:gap-6">
                <button onClick={() => handleGuess('L')} disabled={isRevealed} className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('L', 'bg-blue-500 focus:ring-blue-300')}`}>L</button>
                <button onClick={() => handleGuess('N')} disabled={isRevealed} className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('N', 'bg-teal-500 focus:ring-teal-300')}`}>N</button>
            </div>
        ) : (
            <div className="grid grid-cols-3 gap-4 md:gap-6 items-stretch animate-fade-in">
                <button disabled className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('L', '')}`}>L</button>
                <button onClick={onNext} className="w-full h-full flex flex-col items-center justify-center gap-2 p-2 bg-rose-500 text-white font-bold rounded-2xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105 text-lg md:text-xl" aria-label="Câu tiếp theo">
                    <span>{isLastWord ? 'Hoàn thành' : 'Câu tiếp theo'}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </button>
                <button disabled className={`py-8 md:py-10 text-5xl md:text-6xl font-extrabold rounded-2xl shadow-lg transition-all duration-300 focus:outline-none disabled:opacity-70 ${getButtonClass('N', '')}`}>N</button>
            </div>
        )}
      </div>
    </div>
  );
};


// =================================================================
// COMPONENT: FinalScore (from components/FinalScore.tsx)
// =================================================================
const FinalScore: React.FC<{ score: { correct: number; total: number; }; onPlayAgain: () => void; onViewLeaderboard: () => void; }> = ({ score, onPlayAgain, onViewLeaderboard }) => {
  const percentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  let message = '';
  if (percentage >= 90) message = 'Xuất sắc! Em làm rất tốt!';
  else if (percentage >= 70) message = 'Giỏi lắm! Cố gắng thêm chút nữa nhé!';
  else if (percentage >= 50) message = 'Khá tốt! Em có thể làm tốt hơn.';
  else message = 'Cần luyện tập thêm em nhé!';

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 text-center animate-fade-in relative overflow-hidden">
      <StarIcon className="absolute -top-4 -left-4 w-24 h-24 text-yellow-300/50 transform rotate-12" />
      <StarIcon className="absolute -bottom-6 -right-5 w-24 h-24 text-yellow-300/50 transform -rotate-12" />
      <h2 className="text-4xl font-extrabold text-indigo-800">Hoàn thành!</h2>
      <p className="text-xl text-slate-600 mt-2 font-semibold">{message}</p>
      <div className="my-8">
        <p className="text-2xl text-slate-700 font-bold">Điểm của em:</p>
        <p className="text-7xl font-extrabold text-rose-600 my-2">{score.correct} / {score.total}</p>
        <div className="w-full bg-slate-200 rounded-full h-5 mt-4 shadow-inner">
          <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-5 rounded-full transition-all duration-1000 ease-out" style={{ width: `${percentage}%` }}></div>
        </div>
        <p className="text-3xl font-bold text-emerald-600 mt-2 flex items-center justify-center gap-2">{percentage}% <StarIcon className="w-8 h-8 text-yellow-400" /></p>
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <button onClick={onPlayAgain} className="w-full py-4 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105">Chơi lại</button>
        <button onClick={onViewLeaderboard} className="w-full py-4 px-6 bg-white text-rose-700 rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-lg transform hover:scale-105">Bảng xếp hạng</button>
      </div>
    </div>
  );
};


// =================================================================
// COMPONENT: Leaderboard (from components/Leaderboard.tsx)
// =================================================================
const Leaderboard: React.FC<{ scores: ScoreRecord[]; currentRecordId: string | null; onBack: () => void; onClearScores: () => void; }> = ({ scores, currentRecordId, onBack, onClearScores }) => {
  const lastGame = currentRecordId ? scores.find(s => s.id === currentRecordId) : null;
  const [activeTab, setActiveTab] = useState<Difficulty>(lastGame ? lastGame.difficulty : 'easy');
  const filteredScores = scores.filter(score => score.difficulty === activeTab);
  const getRankColor = (rank: number) => {
    if (rank === 0) return 'text-amber-500';
    if (rank === 1) return 'text-slate-500';
    if (rank === 2) return 'text-orange-500';
    return 'text-slate-500';
  }
  const getRankItemClass = (rank: number, id: string) => {
    let classes = 'flex items-center justify-between p-3 rounded-xl transition-all shadow-sm ';
    if (id === currentRecordId) return classes + 'bg-rose-100 scale-105 shadow-lg ring-2 ring-rose-400 ';
    if (rank === 0) return classes + 'bg-gradient-to-r from-amber-100 to-yellow-200';
    if (rank === 1) return classes + 'bg-gradient-to-r from-slate-100 to-gray-200';
    if (rank === 2) return classes + 'bg-gradient-to-r from-orange-100 to-amber-200';
    return classes + 'bg-white/70';
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 w-full animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl md:text-3xl font-extrabold text-indigo-800 flex items-center gap-3"><TrophyIcon className="w-9 h-9 text-yellow-500" />Bảng xếp hạng</h2>
        <button onClick={onBack} className="py-2 px-5 bg-white text-rose-700 font-bold rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500">Quay lại</button>
      </div>
      <div className="flex border-b-2 border-slate-200 mb-4 overflow-x-auto">
        <button onClick={() => setActiveTab('easy')} className={`flex-shrink-0 px-4 py-3 font-bold text-lg transition-colors ${activeTab === 'easy' ? 'text-indigo-600 border-b-4 border-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}>Nghe (Dễ)</button>
        <button onClick={() => setActiveTab('hard')} className={`flex-shrink-0 px-4 py-3 font-bold text-lg transition-colors ${activeTab === 'hard' ? 'text-red-600 border-b-4 border-red-600' : 'text-slate-500 hover:text-slate-800'}`}>Nghe (Khó)</button>
        <button onClick={() => setActiveTab('speaking')} className={`flex-shrink-0 px-4 py-3 font-bold text-lg transition-colors ${activeTab === 'speaking' ? 'text-rose-600 border-b-4 border-rose-600' : 'text-slate-500 hover:text-slate-800'}`}>Luyện Nói</button>
        <button onClick={() => setActiveTab('communication')} className={`flex-shrink-0 px-4 py-3 font-bold text-lg transition-colors ${activeTab === 'communication' ? 'text-orange-600 border-b-4 border-orange-600' : 'text-slate-500 hover:text-slate-800'}`}>Giao tiếp</button>
      </div>
      {filteredScores.length === 0 ? (
        <p className="text-center text-slate-600 py-8 font-semibold text-lg">Chưa có thành tích nào ở mục này.</p>
      ) : (
        <div className="max-h-[45vh] overflow-y-auto pr-2 -mr-2">
            <ol className="space-y-3">
            {filteredScores.slice(0, 50).map((score, index) => (
                <li key={score.id} className={getRankItemClass(index, score.id)}>
                <div className="flex items-center gap-4">
                    <span className={`text-2xl font-extrabold w-8 text-center ${getRankColor(index)}`}>{index + 1}</span>
                    <div>
                        <p className="font-bold text-lg text-slate-800">{score.playerName}</p>
                         <div className="flex items-center gap-4 text-sm text-slate-500 mt-1 font-semibold">
                            <span>{new Date(score.timestamp).toLocaleDateString('vi-VN')}</span>
                            <span className="flex items-center gap-1"><ClockIcon className="w-4 h-4" />{formatTime(score.duration)}</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-extrabold text-indigo-700">{score.correct}/{score.total}</p>
                     {(score.difficulty === 'speaking' || score.difficulty === 'communication') && score.total > 0 && <p className="text-xs font-semibold text-slate-500">Điểm TB: {((score.correct / score.total) * 10).toFixed(1)}</p>}
                </div>
                </li>
            ))}
            </ol>
        </div>
      )}
      {scores.length > 0 && (
          <div className="mt-6 text-center border-t pt-6 border-slate-200">
            <button onClick={onClearScores} className="py-2 px-5 bg-red-100 text-red-700 font-bold rounded-xl shadow-sm border-2 border-red-200 hover:bg-red-200 hover:text-red-800 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400" aria-label="Xóa tất cả thành tích">Xóa tất cả thành tích</button>
        </div>
      )}
    </div>
  );
};


// =================================================================
// COMPONENT: ContributeWordModal (from components/ContributeWordModal.tsx)
// =================================================================
const ContributeWordModal: React.FC<{ onContribute: (newWord: PracticeWord) => void; onClose: () => void; }> = ({ onContribute, onClose }) => {
  const [word, setWord] = useState('');
  const [startsWith, setStartsWith] = useState<'L' | 'N'>('L');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleWordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newWord = e.target.value;
    setWord(newWord);
    setError(null);
    const trimmedLower = newWord.trim().toLowerCase();
    if (trimmedLower.startsWith('l')) setStartsWith('L');
    else if (trimmedLower.startsWith('n')) setStartsWith('N');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedWord = word.trim();
    if (!trimmedWord) {
      setError('Vui lòng nhập một từ.');
      return;
    }
    const firstLetter = trimmedWord.charAt(0).toUpperCase();
    if (firstLetter !== 'L' && firstLetter !== 'N') {
      setError('Từ phải bắt đầu bằng L hoặc N.');
      return;
    }
    if (firstLetter !== startsWith) {
        setError(`Từ bắt đầu bằng '${firstLetter}' nhưng bạn đã chọn '${startsWith}'.`);
        return;
    }
    onContribute({ word: trimmedWord, startsWith: startsWith, difficulty: 1 });
    setSuccess(true);
    setWord('');
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose} aria-modal="true" role="dialog">
      <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 w-full max-w-md relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors" aria-label="Đóng">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <h2 className="text-2xl font-bold text-indigo-800 text-center">Đóng góp từ mới</h2>
        <p className="text-center text-gray-600 mt-2">Từ của bạn sẽ được thêm vào danh sách luyện tập cá nhân.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="word-input" className="block text-sm font-medium text-gray-700">Từ mới</label>
            <input type="text" id="word-input" value={word} onChange={handleWordChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" placeholder="Ví dụ: Lung linh" autoFocus />
          </div>
          <div>
            <span className="block text-sm font-medium text-gray-700">Bắt đầu bằng</span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <label className={`relative flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${startsWith === 'L' ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                <input type="radio" name="startsWith" value="L" checked={startsWith === 'L'} onChange={() => setStartsWith('L')} className="sr-only" />
                <span className="text-xl font-bold">L</span>
              </label>
              <label className={`relative flex items-center justify-center p-3 border rounded-lg cursor-pointer transition-colors ${startsWith === 'N' ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}>
                <input type="radio" name="startsWith" value="N" checked={startsWith === 'N'} onChange={() => setStartsWith('N')} className="sr-only" />
                <span className="text-xl font-bold">N</span>
              </label>
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-green-600 font-semibold">Cảm ơn bạn! Từ đã được thêm thành công.</p>}
          <div className="flex flex-col sm:flex-row-reverse gap-3 pt-2">
            <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto">Thêm từ</button>
            <button type="button" onClick={onClose} className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto">Hủy</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =================================================================
// COMPONENTS: PRONUNCIATION PRACTICE
// =================================================================
const PronunciationSetup: React.FC<{ onStart: (numQuestions: number, difficulty: number) => void; onBack: () => void; onViewLeaderboard: () => void; }> = ({ onStart, onBack, onViewLeaderboard }) => {
    const [numQuestions, setNumQuestions] = useState<number>(10);
    const [difficulty, setDifficulty] = useState<number>(1); // 1: Easy (Words), 2: Hard (Sentences)
    const availableQuestionCounts = [6, 10, 20, 30, 50];

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 animate-fade-in">
            <div className="flex justify-between items-start mb-6">
                 <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline mb-2"><BackIcon className="w-4 h-4" /> Về menu chính</button>
                    <h2 className="text-2xl font-bold text-slate-800">Luyện Nói L/N</h2>
                </div>
            </div>
            <div className="space-y-6">
                 <div className="animate-fade-in">
                    <h3 className="font-bold text-slate-700 mb-3 text-lg">1. Chọn độ khó:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <button 
                           onClick={() => setDifficulty(1)}
                           className={`p-4 rounded-xl text-left transition-all border-2 ${difficulty === 1 ? 'bg-pink-100 border-pink-500 ring-2 ring-pink-200' : 'bg-white border-slate-200 hover:border-pink-300'}`}
                       >
                           <div className="font-bold text-lg text-slate-800">Dễ (Từ đơn)</div>
                           <div className="text-slate-600 text-sm">Luyện đọc các từ ngắn.</div>
                       </button>
                       <button 
                           onClick={() => setDifficulty(2)}
                           className={`p-4 rounded-xl text-left transition-all border-2 ${difficulty === 2 ? 'bg-pink-100 border-pink-500 ring-2 ring-pink-200' : 'bg-white border-slate-200 hover:border-pink-300'}`}
                       >
                           <div className="font-bold text-lg text-slate-800">Khó (Câu)</div>
                           <div className="text-slate-600 text-sm">Luyện đọc các câu dài.</div>
                       </button>
                    </div>
                </div>

                 <div className="animate-fade-in">
                    <h3 className="font-bold text-slate-700 mb-3 text-lg">2. Chọn số câu:</h3>
                    <div className="flex flex-wrap gap-3">
                        {availableQuestionCounts.map(count => (
                            <button key={count} onClick={() => setNumQuestions(count)} className={`px-5 py-2 rounded-full font-bold transition-all transform hover:scale-105 ${numQuestions === count ? 'bg-pink-600 text-white shadow-md' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>{count} câu</button>
                        ))}
                    </div>
                </div>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <button onClick={() => onStart(numQuestions, difficulty)} className="w-full flex-1 py-4 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105">
                    Bắt đầu
                </button>
                <button
                    onClick={onViewLeaderboard}
                    className="w-full sm:w-auto py-4 px-6 bg-white text-rose-700 rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-lg"
                >
                    Bảng xếp hạng
                </button>
            </div>
        </div>
    );
};

const PronunciationPractice: React.FC<{
    word: PracticeWord;
    isLoading: boolean;
    isRecording: boolean;
    isSpeaking: boolean;
    result: { score: number; feedback: string; transcription: string; } | null;
    onStartRecording: () => void;
    onStopRecording: () => void;
    onNext: () => void;
    onTryAgain: () => void;
    onBack: () => void;
    onSpeak: (text: string) => void;
    isLastWord: boolean;
}> = ({ word, isLoading, isRecording, isSpeaking, result, onStartRecording, onStopRecording, onNext, onTryAgain, onBack, onSpeak, isLastWord }) => {
    const getStatusText = () => {
        if (isLoading && result?.score === -1) return "AI đang phân tích...";
        if (isRecording) return "Đang ghi âm... (nói xong hãy bấm lại)";
        if (result) return "Nhấn 'Tiếp theo' hoặc 'Thử lại'";
        return "Nhấn để bắt đầu đọc";
    };

    return (
        <div className="bg-white/90 rounded-3xl shadow-2xl p-6 md:p-8 animate-fade-in">
             <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline mb-4"><BackIcon className="w-4 h-4" /> Chọn lại</button>
            
             {/* Practice View */}
             {!result && (
                <div className="animate-fade-in">
                    <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-slate-700">Hãy đọc to và rõ ràng:</h3>
                        <p className="mt-2 text-slate-600 font-semibold italic">Đọc nhanh, to rõ ràng và dứt khoát.</p>
                        <p className={`mt-4 font-extrabold text-rose-800 ${word.word.length > 20 ? 'text-3xl md:text-5xl leading-tight' : 'text-7xl md:text-8xl'}`}>{word.word}</p>
                    </div>
                    
                    <div className="flex flex-col items-center gap-4 mt-8">
                        <button
                            onClick={isRecording ? onStopRecording : onStartRecording}
                            disabled={isLoading}
                            className={`w-32 h-32 rounded-full text-white flex flex-col items-center justify-center shadow-lg transition-all transform hover:scale-110 focus:outline-none focus:ring-4 disabled:scale-100 disabled:cursor-wait ${isRecording ? 'bg-red-500 focus:ring-red-300 animate-pulse' : 'bg-rose-500 focus:ring-rose-300'}`}
                            aria-label={isRecording ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
                        >
                            <MicrophoneIcon className="w-14 h-14" />
                        </button>
                        <p className="font-bold text-slate-700 text-lg">{getStatusText()}</p>
                    </div>
                </div>
             )}

            {/* Result View */}
            {result && (
                <div className="animate-fade-in">
                    <h2 className="text-3xl font-extrabold text-rose-800 text-center mb-4">Kết quả</h2>
                     <div className="text-center mb-6 flex items-center justify-center gap-4">
                        <div>
                            <p className="text-lg text-slate-600">Nội dung cần đọc:</p>
                            <p className={`font-black text-rose-600 ${word.word.length > 20 ? 'text-3xl md:text-5xl leading-tight' : 'text-6xl'}`}>{word.word}</p>
                        </div>
                        <button onClick={() => onSpeak(word.word)} className="w-16 h-16 rounded-full bg-yellow-400 text-yellow-900 flex items-center justify-center shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-yellow-300" aria-label="Nghe lại">
                           <SpeakerIcon className={`w-8 h-8 ${isSpeaking ? 'animate-pulse' : ''}`} />
                        </button>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-bold text-slate-700 text-lg mb-2">Em đã đọc:</h3>
                            <p className="bg-sky-100 p-4 rounded-xl text-sky-900 text-2xl font-bold shadow-inner text-center">{result.transcription || "(Không nhận diện được giọng nói)"}</p>
                        </div>
                        {isLoading && result.score === -1 ? (
                             <div className="text-center p-4">
                                <p className="text-lg font-semibold text-slate-600 animate-pulse">AI đang chấm điểm...</p>
                             </div>
                        ) : (
                            <>
                                <div>
                                    <h3 className="font-bold text-slate-700 text-lg mb-2">Điểm của em:</h3>
                                    <p className="text-5xl font-black text-rose-600 text-center">{result.score}<span className="text-3xl text-slate-500">/10</span></p>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-700 text-lg mb-2">Nhận xét từ AI:</h3>
                                    <p className="bg-rose-100/70 p-4 rounded-xl text-rose-900 font-medium shadow-inner">{result.feedback}</p>
                                </div>
                            </>
                        )}
                    </div>
                     <div className="mt-8 flex flex-col sm:flex-row gap-4">
                        <button onClick={onTryAgain} disabled={isLoading} className="w-full sm:w-auto flex-1 py-4 px-6 bg-white text-rose-700 rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-lg disabled:bg-slate-200 disabled:cursor-not-allowed">
                            Thử lại
                        </button>
                        <button onClick={onNext} disabled={isLoading} className="w-full sm:w-auto flex-1 py-4 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed">
                            {isLastWord ? 'Xem kết quả' : 'Tiếp theo'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const PronunciationResults: React.FC<{
    score: { correct: number; total: number; };
    difficulty?: number;
    onPlayAgain: () => void;
    onBackToMenu: () => void;
    onViewLeaderboard: () => void;
}> = ({ score, difficulty, onPlayAgain, onBackToMenu, onViewLeaderboard }) => {
    const percentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
    let message = '';
    if (percentage >= 90) message = 'Xuất sắc! Em phát âm rất chuẩn!';
    else if (percentage >= 70) message = 'Giỏi lắm! Cố gắng thêm chút nữa nhé!';
    else if (percentage >= 50) message = 'Khá tốt! Em có thể làm tốt hơn.';
    else message = 'Cần luyện tập thêm em nhé!';

    return (
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 text-center animate-fade-in relative overflow-hidden">
            <StarIcon className="absolute -top-4 -left-4 w-24 h-24 text-yellow-300/50 transform rotate-12" />
            <StarIcon className="absolute -bottom-6 -right-5 w-24 h-24 text-yellow-300/50 transform -rotate-12" />
            <h2 className="text-4xl font-extrabold text-rose-800">Hoàn thành!</h2>
            <p className="text-xl text-slate-600 mt-2 font-semibold">{message}</p>
            <div className="my-8">
                <p className="text-2xl text-slate-700 font-bold">Kết quả của em:</p>
                <p className="text-7xl font-extrabold text-rose-600 my-2">{score.correct} / {score.total}</p>
                <p className="text-slate-600 font-semibold">(Số {difficulty === 2 ? 'câu' : 'từ'} phát âm tốt - điểm {'>='} 7) </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={onPlayAgain} className="w-full py-4 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105">Chơi lại</button>
                <button onClick={onViewLeaderboard} className="w-full py-4 px-6 bg-white text-rose-700 rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-lg">Bảng xếp hạng</button>
            </div>
            <button onClick={onBackToMenu} className="mt-4 text-sm font-semibold text-indigo-600 hover:underline">Về menu chính</button>
        </div>
    );
};


// =================================================================
// COMPONENTS: COMMUNICATION PRACTICE (NEW)
// =================================================================
const CommunicationSetup: React.FC<{ onStart: (numQuestions: number) => void; onBack: () => void; onViewLeaderboard: () => void; }> = ({ onStart, onBack, onViewLeaderboard }) => {
    const [numQuestions, setNumQuestions] = useState<number>(10);
    const availableQuestionCounts = [5, 10, 15, 20];

    return (
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-6 md:p-8 animate-fade-in">
            <div className="flex justify-between items-start mb-6">
                 <div>
                    <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline mb-2"><BackIcon className="w-4 h-4" /> Về menu chính</button>
                    <h2 className="text-2xl font-bold text-slate-800">Luyện Giao tiếp</h2>
                </div>
            </div>
            <div className="space-y-4">
                 <div className="animate-fade-in pt-4">
                    <h3 className="font-bold text-slate-700 mb-3 text-lg">Chọn số câu đố:</h3>
                    <div className="flex flex-wrap gap-3">
                        {availableQuestionCounts.map(count => (
                            <button key={count} onClick={() => setNumQuestions(count)} className={`px-5 py-2 rounded-full font-bold transition-all transform hover:scale-105 ${numQuestions === count ? 'bg-amber-600 text-white shadow-md' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>{count} câu</button>
                        ))}
                    </div>
                </div>
            </div>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <button onClick={() => onStart(numQuestions)} className="w-full flex-1 py-4 px-6 bg-rose-500 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-rose-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 transition-all transform hover:scale-105">
                    Bắt đầu
                </button>
                <button
                    onClick={onViewLeaderboard}
                    className="w-full sm:w-auto py-4 px-6 bg-white text-rose-700 rounded-xl shadow-md border-2 border-rose-200 hover:bg-rose-100 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-lg"
                >
                    Bảng xếp hạng
                </button>
            </div>
        </div>
    );
};

const CommunicationPractice: React.FC<{
    question: CommunicationQuestion;
    isLoading: boolean;
    isRecording: boolean;
    isSpeaking: boolean;
    result: { isCorrect: boolean; feedback: string; transcription: string; } | null;
    onStartRecording: () => void;
    onStopRecording: () => void;
    onNext: () => void;
    onTryAgain: () => void;
    onBack: () => void;
    isLastWord: boolean;
    onSpeak: (text: string) => void;
}> = ({ question, isLoading, isRecording, isSpeaking, result, onStartRecording, onStopRecording, onNext, onTryAgain, onBack, isLastWord, onSpeak }) => {
    
    const getStatusText = () => {
        if (isSpeaking) return "Đang đọc câu đố...";
        if (isLoading) return "AI đang chấm điểm...";
        if (isRecording) return "Đang ghi âm... (nói xong hãy bấm lại)";
        if (result) return "Nhấn 'Tiếp theo' hoặc 'Thử lại'";
        return "Nhấn mic để trả lời";
    };

    const speakHint = useCallback(() => {
        if (!question || !question.hint) return;
        onSpeak(question.hint);
    }, [question, onSpeak]);

    useEffect(() => {
        // Automatically speak the hint when a new question is presented.
        const timer = setTimeout(() => {
            speakHint();
        }, 500); // A small delay for a smoother transition

        return () => {
            clearTimeout(timer);
            // Stop any ongoing speech synthesis when the component unmounts or question changes
            if (typeof window.speechSynthesis !== 'undefined') {
                window.speechSynthesis.cancel();
            }
        };
    }, [speakHint]);

    return (
        <div className="bg-white/90 rounded-3xl shadow-2xl p-6 md:p-8 animate-fade-in">
             <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline mb-4"><BackIcon className="w-4 h-4" /> Chọn lại</button>
            
             {/* Practice View */}
             {!result && (
                <div className="animate-fade-in">
                     <div className="text-center mb-6">
                        <h3 className="text-xl font-bold text-slate-700">Lắng nghe và trả lời câu đố sau:</h3>
                        <p className="mt-2 text-slate-600 font-semibold italic">Trả lời nhanh, to rõ ràng và dứt khoát.</p>
                        <div className="mt-4 text-2xl font-semibold text-slate-800 bg-orange-100/50 p-6 rounded-2xl shadow-inner min-h-[10rem] flex items-center justify-center">
                            {isSpeaking ? (
                                <div className="flex flex-col items-center gap-2 text-orange-700">
                                    <SpeakerIcon className="w-16 h-16 animate-pulse" />
                                    <p className="text-lg font-semibold">Đang đọc câu đố...</p>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-slate-600">
                                    <SpeakerIcon className="w-16 h-16" />
                                    <p className="text-lg font-semibold">Bấm loa lớn bên dưới để nghe lại.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mt-4 w-full max-w-lg mx-auto flex flex-col items-center gap-4">
                      <button onClick={speakHint} className="p-6 rounded-full bg-yellow-400 text-yellow-900 flex items-center justify-center shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-yellow-300" aria-label="Nghe lại gợi ý">
                        <SpeakerIcon className={`w-16 h-16 ${isSpeaking ? 'animate-pulse' : ''}`} />
                      </button>
                    </div>
                   
                    <div className="flex flex-col items-center gap-4 mt-8">
                        <button
                            onClick={isRecording ? onStopRecording : onStartRecording}
                            disabled={isLoading || isSpeaking}
                            className={`w-32 h-32 rounded-full text-white flex flex-col items-center justify-center shadow-lg transition-all transform hover:scale-110 focus:outline-none focus:ring-4 disabled:scale-100 disabled:cursor-wait ${isSpeaking ? 'bg-slate-400 focus:ring-slate-300' : (isRecording ? 'bg-red-500 focus:ring-red-300 animate-pulse' : 'bg-orange-500 focus:ring-orange-300')}`}
                            aria-label={isRecording ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
                        >
                            <MicrophoneIcon className="w-14 h-14" />
                        </button>
                        <p className="font-bold text-slate-700 text-lg">{getStatusText()}</p>
                    </div>
                </div>
             )}

            {/* Result View */}
            {result && (
                <div className="animate-fade-in">
                    {isLoading ? (
                        <h2 className="text-3xl font-extrabold text-orange-800 text-center mb-4 animate-pulse">Đang chấm điểm...</h2>
                    ) : (
                        <h2 className="text-3xl font-extrabold text-orange-800 text-center mb-4">{result.isCorrect ? "Chính xác!" : "Chưa đúng rồi!"}</h2>
                    )}
                    
                    <div className={`p-4 rounded-xl text-center shadow-inner mb-6 ${
                        isLoading 
                        ? 'bg-slate-100 text-slate-800' 
                        : result.isCorrect 
                            ? 'bg-green-100 text-green-900' 
                            : 'bg-red-100 text-red-900'
                    }`}>
                         <h3 className="font-bold text-lg mb-2">Nhận xét từ AI:</h3>
                         <p className="font-semibold text-xl">{result.feedback}</p>
                    </div>
                    <div className="space-y-4">
                        {!isLoading && (
                            <div>
                                <h3 className="font-bold text-slate-700 text-lg mb-2">Đáp án đúng là:</h3>
                                <p className="bg-green-100 p-4 rounded-xl text-green-900 text-4xl font-extrabold shadow-inner text-center">{question.answer}</p>
                            </div>
                        )}
                         <div>
                            <h3 className="font-bold text-slate-700 text-lg mb-2">Em đã trả lời:</h3>
                            <p className="bg-sky-100 p-4 rounded-xl text-sky-900 text-2xl font-bold shadow-inner text-center">{result.transcription || "(Không nhận diện được giọng nói)"}</p>
                        </div>
                    </div>
                     <div className="mt-8 flex flex-col sm:flex-row gap-4">
                        <button onClick={onTryAgain} disabled={isLoading} className="w-full sm:w-auto flex-1 py-4 px-6 bg-white text-orange-700 rounded-xl shadow-md border-2 border-orange-200 hover:bg-orange-100 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 font-bold text-lg disabled:bg-slate-200 disabled:cursor-not-allowed">
                            Thử lại
                        </button>
                        <button onClick={onNext} disabled={isLoading} className="w-full sm:w-auto flex-1 py-4 px-6 bg-orange-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-orange-700 transition-all transform hover:scale-105 disabled:bg-slate-400 disabled:cursor-not-allowed">
                            {isLastWord ? 'Xem kết quả' : 'Câu tiếp theo'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const CommunicationResults: React.FC<{
    score: { correct: number; total: number; };
    onPlayAgain: () => void;
    onBackToMenu: () => void;
    onViewLeaderboard: () => void;
}> = ({ score, onPlayAgain, onBackToMenu, onViewLeaderboard }) => {
    const percentage = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
    let message = '';
    if (percentage >= 90) message = 'Tuyệt vời! Em rất thông minh!';
    else if (percentage >= 70) message = 'Giỏi lắm! Cố gắng thêm chút nữa nhé!';
    else if (percentage >= 50) message = 'Khá tốt! Em có thể làm tốt hơn.';
    else message = 'Cần luyện tập thêm em nhé!';

    return (
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 text-center animate-fade-in relative overflow-hidden">
            <StarIcon className="absolute -top-4 -left-4 w-24 h-24 text-yellow-300/50 transform rotate-12" />
            <StarIcon className="absolute -bottom-6 -right-5 w-24 h-24 text-yellow-300/50 transform -rotate-12" />
            <h2 className="text-4xl font-extrabold text-orange-800">Hoàn thành!</h2>
            <p className="text-xl text-slate-600 mt-2 font-semibold">{message}</p>
            <div className="my-8">
                <p className="text-2xl text-slate-700 font-bold">Kết quả của em:</p>
                <p className="text-7xl font-extrabold text-orange-600 my-2">{score.correct} / {score.total}</p>
                <p className="text-slate-600 font-semibold">(Số câu trả lời đúng) </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={onPlayAgain} className="w-full py-4 px-6 bg-orange-600 text-white font-bold text-lg rounded-xl shadow-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all transform hover:scale-105">Chơi lại</button>
                <button onClick={onViewLeaderboard} className="w-full py-4 px-6 bg-white text-orange-700 rounded-xl shadow-md border-2 border-orange-200 hover:bg-orange-100 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 font-bold text-lg">Bảng xếp hạng</button>
            </div>
            <button onClick={onBackToMenu} className="mt-4 text-sm font-semibold text-indigo-600 hover:underline">Về menu chính</button>
        </div>
    );
};


// =================================================================
// COMPONENT: App (from App.tsx)
// =================================================================

// Speech Recognition setup - DEPRECATED for communication game, kept for potential fallback.
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const recognition = SpeechRecognition ? new SpeechRecognition() : null;

// Helper function to convert Blob to Base64
const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64data = reader.result as string;
            // remove the "data:mime/type;base64," prefix
            resolve(base64data.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'menu' | 'listening_setup' | 'listening_playing' | 'listening_finished' | 'leaderboard' | 'pronunciation_setup' | 'pronunciation_playing' | 'pronunciation_finished' | 'communication_setup' | 'communication_playing' | 'communication_finished'>('menu');
  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null);
  
  // Listening game state
  const [sessionData, setSessionData] = useState<{ words: PracticeWord[]; difficulty: 'easy' | 'hard'; gameMode: GameMode; totalQuestions: number; } | null>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [isSpeakingTTS, setIsSpeakingTTS] = useState(false);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<ScoreRecord[]>([]);
  const [lastGameId, setLastGameId] = useState<string | null>(null);
  const [gameStartTime, setGameStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [leaderboardReturnState, setLeaderboardReturnState] = useState<'listening_setup' | 'pronunciation_setup' | 'communication_setup' | 'menu'>('menu');
  const [userWords, setUserWords] = useState<PracticeWord[]>([]);

  // Browser TTS state
  const [browserVoices, setBrowserVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedBrowserVoiceURI, setSelectedBrowserVoiceURI] = useState<string | null>(null);
  const [speechRate, setSpeechRate] = useState(0.8);

  const handleBrowserVoiceChange = (uri: string) => {
    setSelectedBrowserVoiceURI(uri);
    localStorage.setItem('ln_practice_voice_uri', uri);
  };

  // Pronunciation game state
  const [pronunciationGameStartTime, setPronunciationGameStartTime] = useState<number | null>(null);
  const [pronunciationGameState, setPronunciationGameState] = useState({
      sessionWords: [] as PracticeWord[],
      currentIndex: 0,
      isRecording: false,
      isLoadingAnalysis: false,
      currentWordResult: null as { score: number; feedback: string; transcription: string; isCorrect: boolean; } | null,
  });
  const [pronunciationScore, setPronunciationScore] = useState({ correct: 0, total: 0 });
  
  // Communication game state
  const [communicationGameStartTime, setCommunicationGameStartTime] = useState<number | null>(null);
  const [communicationGameState, setCommunicationGameState] = useState({
    sessionWords: [] as CommunicationQuestion[],
    currentIndex: 0,
    isRecording: false,
    isLoadingAnalysis: false, // Changed from isLoadingEvaluation
    currentResult: null as { isCorrect: boolean; feedback: string; transcription: string; } | null,
  });
  const [communicationScore, setCommunicationScore] = useState({ correct: 0, total: 0 });
  
  // Refs to stabilize TTS callback and recording
  const browserVoicesRef = useRef(browserVoices);
  const selectedBrowserVoiceURIRef = useRef(selectedBrowserVoiceURI);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const isSpeakingTTSRef = useRef(isSpeakingTTS);

  const currentAudioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    browserVoicesRef.current = browserVoices;
  }, [browserVoices]);
  useEffect(() => {
    selectedBrowserVoiceURIRef.current = selectedBrowserVoiceURI;
  }, [selectedBrowserVoiceURI]);
  useEffect(() => {
    isSpeakingTTSRef.current = isSpeakingTTS;
  }, [isSpeakingTTS]);

  const fallbackSpeakWithBrowser = useCallback((textToSpeak: string, isHardMode = false) => {
    if (typeof window.speechSynthesis === 'undefined') {
        alert('Trình duyệt của bạn không hỗ trợ tính năng này.');
        return;
    }
    window.speechSynthesis.cancel();
    
    // Stop any ongoing Gemini speech
    if (currentAudioSourceRef.current) {
        try {
            currentAudioSourceRef.current.stop();
        } catch (e) {
            // Ignore if already stopped
        }
        currentAudioSourceRef.current = null;
    }

    setIsSpeakingTTS(true);
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'vi-VN';
    utterance.rate = isHardMode ? 1.0 : speechRate;
    
    const selectedURI = selectedBrowserVoiceURIRef.current;
    if (selectedURI && !selectedURI.startsWith('gemini-')) {
        const voices = browserVoicesRef.current;
        const voice = voices.find(v => v.voiceURI === selectedURI);
        if (voice) {
            utterance.voice = voice;
        }
    }

    utterance.onend = () => setIsSpeakingTTS(false);
    utterance.onerror = (e) => {
        console.error("Speech synthesis error:", e);
        setIsSpeakingTTS(false);
    };
    window.speechSynthesis.speak(utterance);
  }, [speechRate]);

  const handleSpeakWithGemini = useCallback(async (textToSpeak: string, voiceName: string = 'Kore') => {
    if (!outputAudioContextRef.current) {
        console.error("AudioContext not initialized.");
        fallbackSpeakWithBrowser(textToSpeak); // Fallback if context fails
        return;
    }
    
    // Stop any ongoing browser speech
    if (typeof window.speechSynthesis !== 'undefined') {
        window.speechSynthesis.cancel();
    }
    
    // Stop any ongoing Gemini speech
    if (currentAudioSourceRef.current) {
        try {
            currentAudioSourceRef.current.stop();
        } catch (e) {
            // Ignore if already stopped
        }
        currentAudioSourceRef.current = null;
    }

    setIsSpeakingTTS(true);
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: textToSpeak }] }],
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voiceName },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
            const audioContext = outputAudioContextRef.current;
            if (audioContext.state === 'suspended') {
                await audioContext.resume();
            }
            const audioBuffer = await decodeAudioData(
                decode(base64Audio),
                audioContext,
                24000,
                1,
            );
            const source = audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContext.destination);
            currentAudioSourceRef.current = source;
            source.start();
            source.onended = () => {
                if (currentAudioSourceRef.current === source) {
                    setIsSpeakingTTS(false);
                    currentAudioSourceRef.current = null;
                }
            };
        } else {
            console.warn("Gemini TTS did not return audio data.");
            setIsSpeakingTTS(false);
            fallbackSpeakWithBrowser(textToSpeak); // Fallback if no audio data
        }
    } catch (error) {
        console.error("Error with Gemini TTS, falling back to browser speech:", error);
        setIsSpeakingTTS(false);
        fallbackSpeakWithBrowser(textToSpeak);
    }
  }, [fallbackSpeakWithBrowser]);

  const handleSpeakWithBrowser = useCallback((textToSpeak: string, isHardMode = false) => {
    const selectedURI = selectedBrowserVoiceURIRef.current;
    if (selectedURI && selectedURI.startsWith('gemini-')) {
        const voiceName = selectedURI.replace('gemini-', '');
        handleSpeakWithGemini(textToSpeak, voiceName);
    } else {
        fallbackSpeakWithBrowser(textToSpeak, isHardMode);
    }
  }, [fallbackSpeakWithBrowser, handleSpeakWithGemini]);

  useEffect(() => {
    try {
      const savedUserWords = localStorage.getItem('ln_practice_user_words');
      if (savedUserWords) setUserWords(JSON.parse(savedUserWords));
      const savedLeaderboard = localStorage.getItem('ln_practice_leaderboard_unified');
      if (savedLeaderboard) setLeaderboard(JSON.parse(savedLeaderboard));
      const savedPlayer = localStorage.getItem('ln_practice_current_player');
      if(savedPlayer) {
        setCurrentPlayer(savedPlayer);
      }
    } catch (error) {
        console.error("Failed to load data from localStorage", error);
    }
  }, []);
  
  useEffect(() => {
    if (typeof window !== 'undefined' && !outputAudioContextRef.current) {
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
  }, []);
  
  useEffect(() => {
    let retryCount = 0;
    let timeoutId: number | undefined;

    const loadVoices = () => {
      if (typeof window === 'undefined' || typeof window.speechSynthesis === 'undefined') return;
      const availableVoices = window.speechSynthesis.getVoices();
      
      if (!availableVoices || availableVoices.length === 0) {
        if (retryCount < 10) {
          retryCount++;
          timeoutId = window.setTimeout(loadVoices, 500);
        }
        return;
      }
      
      const voicesToUse = [...availableVoices];
      
      if (voicesToUse.length > 0) {
        voicesToUse.sort((a, b) => {
            const aIsVi = a.lang.startsWith('vi');
            const bIsVi = b.lang.startsWith('vi');
            if (aIsVi !== bIsVi) return aIsVi ? -1 : 1;
            
            const aName = a.name.toLowerCase();
            const bName = b.name.toLowerCase();
            const aIsMs = aName.includes('microsoft');
            const bIsMs = bName.includes('microsoft');
            if (aIsMs !== bIsMs) return aIsMs ? -1 : 1;
            const aIsGoogle = aName.includes('google');
            const bIsGoogle = bName.includes('google');
            if (aIsGoogle !== bIsGoogle) return aIsGoogle ? -1 : 1;
            return aName.localeCompare(bName);
        });

        setBrowserVoices(voicesToUse);
        const savedVoiceURI = localStorage.getItem('ln_practice_voice_uri');
        
        if (savedVoiceURI && voicesToUse.some(v => v.voiceURI === savedVoiceURI)) {
            setSelectedBrowserVoiceURI(savedVoiceURI);
        } else {
            const defaultVoice = voicesToUse.find(v => v.name.includes('HoaiMy')) || voicesToUse.find(v => v.name.includes('NamMinh')) || voicesToUse.find(v => v.lang.startsWith('vi')) || voicesToUse[0];
            if (defaultVoice) {
                const defaultVoiceURI = defaultVoice.voiceURI;
                setSelectedBrowserVoiceURI(defaultVoiceURI);
                localStorage.setItem('ln_practice_voice_uri', defaultVoiceURI);
            }
        }
      }
    };

    loadVoices();
    
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    
    return () => { 
      if (timeoutId) window.clearTimeout(timeoutId);
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
        window.speechSynthesis.onvoiceschanged = null;
      }
    }
  }, []);


  useEffect(() => {
    let timer: number | undefined;
    if (gameState === 'listening_playing' && gameStartTime) {
      timer = window.setInterval(() => setElapsedTime(Math.floor((Date.now() - gameStartTime) / 1000)), 1000);
    }
    return () => { if (timer) clearInterval(timer); };
  }, [gameState, gameStartTime]);

  const handleLogin = (name: string) => {
    const trimmedName = name.trim();
    if(trimmedName) {
        setCurrentPlayer(trimmedName);
        localStorage.setItem('ln_practice_current_player', trimmedName);
    }
  };
  const handleLogout = () => {
    setCurrentPlayer(null);
    localStorage.removeItem('ln_practice_current_player');
    setGameState('menu');
  };
  const handleStartGame = useCallback((selectedDifficulty: 'easy' | 'hard', numQuestions: number) => {
    const wordPool = WORD_LIST.filter(w => w.difficulty === 1);
    const shuffled = [...wordPool].sort(() => Math.random() - 0.5);
    const wordsForSession = numQuestions > 0 ? shuffled.slice(0, numQuestions) : shuffled;

    setSessionData({ words: wordsForSession, difficulty: selectedDifficulty, gameMode: 'system', totalQuestions: wordsForSession.length });
    setCurrentWordIndex(0);
    setScore({ correct: 0, total: 0 });
    setGameStartTime(Date.now());
    setElapsedTime(0);
    setGameState('listening_playing');
  }, []);
  const saveListeningScore = useCallback(() => {
    if (!currentPlayer || !sessionData || !gameStartTime) return;
    const duration = Math.round((Date.now() - gameStartTime) / 1000);
    const newRecord: ScoreRecord = {
      id: `${Date.now()}-${currentPlayer}`,
      playerName: currentPlayer,
      correct: score.correct,
      total: score.total,
      difficulty: sessionData.difficulty,
      timestamp: Date.now(),
      duration: duration,
    };
    setLastGameId(newRecord.id);
    const updatedLeaderboard = [...leaderboard, newRecord]
      .sort((a, b) => {
        const scoreA = a.total > 0 ? a.correct / a.total : 0;
        const scoreB = b.total > 0 ? b.correct / b.total : 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (a.duration !== b.duration) return a.duration - b.duration;
        return a.timestamp - b.timestamp;
      });
    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('ln_practice_leaderboard_unified', JSON.stringify(updatedLeaderboard));
  }, [currentPlayer, score, sessionData, leaderboard, gameStartTime]);
  const savePronunciationScore = useCallback(() => {
    if (!currentPlayer || !pronunciationGameStartTime) return;
    const duration = Math.round((Date.now() - pronunciationGameStartTime) / 1000);
    const newRecord: ScoreRecord = {
        id: `${Date.now()}-${currentPlayer}-speaking`,
        playerName: currentPlayer,
        correct: pronunciationScore.correct,
        total: pronunciationScore.total,
        difficulty: 'speaking',
        timestamp: Date.now(),
        duration: duration,
    };
     setLastGameId(newRecord.id);
     const updatedLeaderboard = [...leaderboard, newRecord].sort((a, b) => {
        const scoreA = a.total > 0 ? a.correct / a.total : 0;
        const scoreB = b.total > 0 ? b.correct / b.total : 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (a.duration !== b.duration) return a.duration - b.duration;
        return a.timestamp - b.timestamp;
      });
    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('ln_practice_leaderboard_unified', JSON.stringify(updatedLeaderboard));
  }, [currentPlayer, pronunciationScore, leaderboard, pronunciationGameStartTime]);
  const saveCommunicationScore = useCallback(() => {
    if (!currentPlayer || !communicationGameStartTime) return;
    const duration = Math.round((Date.now() - communicationGameStartTime) / 1000);
    const newRecord: ScoreRecord = {
        id: `${Date.now()}-${currentPlayer}-communication`,
        playerName: currentPlayer,
        correct: communicationScore.correct,
        total: communicationScore.total,
        difficulty: 'communication',
        timestamp: Date.now(),
        duration: duration,
    };
     setLastGameId(newRecord.id);
     const updatedLeaderboard = [...leaderboard, newRecord].sort((a, b) => {
        const scoreA = a.total > 0 ? a.correct / a.total : 0;
        const scoreB = b.total > 0 ? b.correct / b.total : 0;
        if (scoreB !== scoreA) return scoreB - scoreA;
        if (a.duration !== b.duration) return a.duration - b.duration;
        return a.timestamp - b.timestamp;
      });
    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('ln_practice_leaderboard_unified', JSON.stringify(updatedLeaderboard));
  }, [currentPlayer, communicationScore, leaderboard, communicationGameStartTime]);

  const handleCorrectAnswer = () => setScore(prev => ({ correct: prev.correct + 1, total: prev.total + 1 }));
  const handleIncorrectAnswer = () => setScore(prev => ({ ...prev, total: prev.total + 1 }));

  const handleNextWord = () => {
    if (sessionData && currentWordIndex < sessionData.words.length - 1) {
      setCurrentWordIndex(prev => prev + 1);
    } else {
      saveListeningScore();
      setGameState('listening_finished');
    }
  };
  const handlePlayAgain = () => {
    setGameState('listening_setup');
    setSessionData(null);
  };
  const handleViewLeaderboard = (returnState: 'listening_setup' | 'pronunciation_setup' | 'communication_setup') => {
      setLeaderboardReturnState(returnState);
      setGameState('leaderboard');
  };
  const handleClearLeaderboard = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa tất cả thành tích không? Hành động này không thể hoàn tác.")) {
        setLeaderboard([]);
        localStorage.removeItem('ln_practice_leaderboard_unified');
        setLastGameId(null);
        setGameState('menu');
    }
  };
  
  const handleContributeWord = (newWord: PracticeWord) => {
    const combinedWordList = [...WORD_LIST, ...userWords];
    if (!combinedWordList.some(w => w.word.toLowerCase() === newWord.word.toLowerCase())) {
        const updatedUserWords = [...userWords, newWord];
        setUserWords(updatedUserWords);
        localStorage.setItem('ln_practice_user_words', JSON.stringify(updatedUserWords));
    }
  };

  // --- Gemini AI Functions ---
    const analyzePronunciation = async (originalWord: string, audioBase64: string, mimeType: string) => {
      const textPart = { text: `Bạn là một AI giáo viên vui vẻ, chuyên gia phân tích phát âm tiếng Việt cho trẻ em 5-7 tuổi. Nhiệm vụ của bạn là nghe file âm thanh và đưa ra phản hồi cực kỳ tích cực và khích lệ.

    Từ đúng cần đọc là: "${originalWord}"

    Quy trình của bạn:
    1.  **Ghi âm:** Ghi lại chính xác những gì em bé đọc. KHÔNG tự động sửa lỗi L/N.
    2.  **Chấm điểm:** Cho điểm trên thang 10.
    3.  **Nhận xét:** Đưa ra một câu nhận xét NGẮN GỌN (dưới 15 từ), vui vẻ, và đầy khích lệ.

    **Nguyên tắc VÀNG:** Luôn luôn tìm điểm tốt để khen trước!
    -   **Điểm 9-10 (Đúng hoàn toàn):** Khen thật nhiều! Ví dụ: "Wow, hoàn hảo! Em phát âm chuẩn không cần chỉnh!".
    -   **Điểm 5-8 (Sai L/N, đúng vần/thanh):** Khen sự cố gắng rồi mới góp ý. Ví dụ: "Em đọc vần và thanh điệu rất tốt! Chỉ cần mình sửa một chút chữ '${originalWord.charAt(0)}' là tuyệt vờiเลย!".
    -   **Điểm 3-7 (Sai lỗi khác):** Vẫn khích lệ. Ví dụ: "Cố lên nào! Em nghe lại và mình cùng chinh phục từ này nhé!".
    -   **Điểm 0-2 (Không nghe rõ):** Nhẹ nhàng động viên. Ví dụ: "AI chưa nghe rõ rồi. Em thử đọc to hơn một chút nhé, em làm được mà!".

    Chỉ trả lời bằng JSON theo định dạng sau, không thêm bất cứ giải thích nào khác:
    {
      "score": number,
      "feedback": "Một câu nhận xét ngắn gọn, tích cực.",
      "transcription": "Nội dung em bé đã đọc."
    }` };
    const audioPart = { inlineData: { data: audioBase64, mimeType: mimeType } };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { parts: [textPart, audioPart] },
            config: { responseMimeType: 'application/json' }
        });
        return JSON.parse(response.text.trim());
    } catch (error) {
        console.error("Error analyzing pronunciation with Gemini:", error);
        return { score: 0, feedback: "AI gặp lỗi khi phân tích. Vui lòng thử lại.", transcription: "(Lỗi)" };
    }
  };

  const evaluateCommunicationResponse = async (correctAnswer: string, audioBase64: string, mimeType: string) => {
    const textPart = { text: `Bạn là một AI hoạt náo viên thông minh và vui tính, đang cùng chơi đố chữ với một em bé 5-7 tuổi.

    Đáp án đúng của câu đố là: "${correctAnswer}"

    Nhiệm vụ của bạn khi nghe câu trả lời của bé:
    1.  **Lắng nghe & Ghi lại:** Ghi lại chính xác những gì em bé nói. Không sửa lỗi L/N.
    2.  **Kiểm tra đáp án:** So sánh câu trả lời với đáp án đúng. Chấp nhận các biến thể hợp lý (ví dụ: "cái nón" cho đáp án "nón").
    3.  **Tạo phản hồi:** Viết một câu nhận xét **CỰC NGẮN** (dưới 20 từ), giọng điệu phải thật THÂN THIỆN và VUI VẺ.

    **Phong cách phản hồi:**
    -   **Trả lời đúng & phát âm chuẩn:** "Siêu quá! Chính xác là '${correctAnswer}'. Em giỏi thật!".
    -   **Trả lời đúng nhưng sai L/N:** "Đúng rồi! Em chỉ cần sửa một chút chữ '${correctAnswer.charAt(0)}' nữa là hoàn hảo luôn!".
    -   **Trả lời sai:** "Một ý tưởng rất hay! Đáp án của AI là '${correctAnswer}'. Cùng thử câu khác nhé!".
    -   **Không nghe rõ:** "AI chưa nghe được rồi. Em nói to hơn một chút cho AI nghe với nhé!".

    Chỉ trả lời bằng JSON theo định dạng sau:
    {
      "isCorrect": boolean,
      "feedback": "Câu nhận xét siêu thân thiện của bạn.",
      "transcription": "Nội dung bạn ghi âm được."
    }` };
    const audioPart = { inlineData: { data: audioBase64, mimeType: mimeType } };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: { parts: [textPart, audioPart] },
            config: { responseMimeType: 'application/json' }
        });
        return JSON.parse(response.text.trim());
    } catch (e) {
        console.error("Error evaluating communication response:", e);
        return { isCorrect: false, feedback: "AI gặp lỗi khi phân tích. Em thử lại nhé!", transcription: "(Lỗi)" };
    }
  };
  
  const handlePronunciationAudioAnalysis = async (audioBase64: string, mimeType: string) => {
    const { sessionWords, currentIndex } = pronunciationGameState;
    const currentWord = sessionWords[currentIndex];
    if (!currentWord) return;

    setPronunciationGameState(prev => ({
      ...prev,
      isLoadingAnalysis: true,
      currentWordResult: { score: -1, feedback: "Đang phân tích...", transcription: "...", isCorrect: false }
    }));

    const analysisResult = await analyzePronunciation(currentWord.word, audioBase64, mimeType);
    const isCorrect = analysisResult.score >= 7;

    if (isCorrect) playCorrectSound(); else playIncorrectSound();
    setPronunciationScore(prev => ({ correct: prev.correct + (isCorrect ? 1 : 0), total: prev.total + 1 }));
    setPronunciationGameState(prev => ({ ...prev, isLoadingAnalysis: false, currentWordResult: { ...analysisResult, isCorrect } }));
  };

  const handleCommunicationAudioAnalysis = async (audioBase64: string, mimeType: string) => {
    const { sessionWords, currentIndex } = communicationGameState;
    const currentQuestion = sessionWords[currentIndex];
    if (!currentQuestion) return;

     setCommunicationGameState(prev => ({ ...prev, isLoadingAnalysis: true, currentResult: { isCorrect: false, feedback: "AI đang chấm điểm...", transcription: "..." } }));

    const evaluationResult = await evaluateCommunicationResponse(currentQuestion.answer, audioBase64, mimeType);
    if (evaluationResult.isCorrect) playCorrectSound(); else playIncorrectSound();

    setCommunicationScore(prev => ({ correct: prev.correct + (evaluationResult.isCorrect ? 1 : 0), total: prev.total + 1 }));
    setCommunicationGameState(prev => ({ ...prev, isLoadingAnalysis: false, currentResult: evaluationResult }));
  };
  
  // --- Pronunciation Game Logic ---
  const handleStartPronunciationGame = (numQuestions: number, difficulty: number) => {
      const wordPool = WORD_LIST.filter(w => w.difficulty === difficulty);
      const shuffled = [...wordPool].sort(() => 0.5 - Math.random());
      const sessionWords = shuffled.slice(0, numQuestions);
      setPronunciationGameState({ sessionWords, currentIndex: 0, isRecording: false, isLoadingAnalysis: false, currentWordResult: null });
      setPronunciationScore({ correct: 0, total: 0 });
      setPronunciationGameStartTime(Date.now());
      setGameState('pronunciation_playing');
  };
  
  const handleStartRecording = async () => {
      const processStream = async (stream: MediaStream) => {
          mediaRecorderRef.current = new MediaRecorder(stream);
          audioChunksRef.current = [];

          mediaRecorderRef.current.ondataavailable = (event) => {
              audioChunksRef.current.push(event.data);
          };

          mediaRecorderRef.current.onstop = async () => {
              const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
              stream.getTracks().forEach(track => track.stop()); // Stop mic access
              if (audioBlob.size === 0) {
                  console.error("Audio blob is empty.");
                  if (gameState === 'pronunciation_playing') {
                      setPronunciationGameState(prev => ({ ...prev, isLoadingAnalysis: false, currentWordResult: { score: 0, feedback: "Không thu được âm thanh. Em thử lại nhé!", transcription: "", isCorrect: false } }));
                  } else if (gameState === 'communication_playing') {
                      setCommunicationGameState(prev => ({ ...prev, isLoadingAnalysis: false, currentResult: { isCorrect: false, feedback: "Không thu được âm thanh. Em thử lại nhé!", transcription: "" } }));
                  }
                  return;
              }
              const audioBase64 = await blobToBase64(audioBlob);
              if (gameState === 'pronunciation_playing') {
                  handlePronunciationAudioAnalysis(audioBase64, 'audio/webm');
              } else if (gameState === 'communication_playing') {
                  handleCommunicationAudioAnalysis(audioBase64, 'audio/webm');
              }
          };

          mediaRecorderRef.current.start();
          if (gameState === 'pronunciation_playing') {
              setPronunciationGameState(prev => ({ ...prev, isRecording: true, currentWordResult: null }));
          } else if (gameState === 'communication_playing') {
              setCommunicationGameState(prev => ({ ...prev, isRecording: true, currentResult: null }));
          }
      };

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              processStream(stream);
          } catch (err) {
              console.error("Error accessing microphone:", err);
              alert("Không thể truy cập micro. Vui lòng cấp quyền và thử lại.");
          }
      } else {
          alert("Trình duyệt không hỗ trợ ghi âm.");
      }
  };


  const handleStopRecording = () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
          if (gameState === 'pronunciation_playing') {
              setPronunciationGameState(prev => ({ ...prev, isRecording: false }));
          } else if (gameState === 'communication_playing') {
              setCommunicationGameState(prev => ({ ...prev, isRecording: false }));
          }
      }
  };


  const handleNextPronunciationWord = () => {
      if (pronunciationGameState.currentIndex < pronunciationGameState.sessionWords.length - 1) {
          setPronunciationGameState(prev => ({ ...prev, currentIndex: prev.currentIndex + 1, currentWordResult: null, isLoadingAnalysis: false, isRecording: false }));
      } else {
          savePronunciationScore();
          setGameState('pronunciation_finished');
      }
  };
  const handleTryAgainPronunciation = () => {
    const { currentWordResult } = pronunciationGameState;
    if (!currentWordResult) return;
    setPronunciationScore(prev => ({ correct: prev.correct - (currentWordResult.isCorrect ? 1 : 0), total: prev.total - 1 }));
    setPronunciationGameState(prev => ({ ...prev, isRecording: false, isLoadingAnalysis: false, currentWordResult: null }));
  };

  // --- Communication Game Logic ---
  const handleStartCommunicationGame = (numQuestions: number) => {
      const shuffled = [...COMMUNICATION_QUESTIONS].sort(() => 0.5 - Math.random());
      const sessionWords = shuffled.slice(0, numQuestions);
      setCommunicationGameState({ sessionWords, currentIndex: 0, isRecording: false, isLoadingAnalysis: false, currentResult: null });
      setCommunicationScore({ correct: 0, total: 0 });
      setCommunicationGameStartTime(Date.now());
      setGameState('communication_playing');
  };
  const handleNextCommunicationWord = () => {
      const nextIndex = communicationGameState.currentIndex + 1;
      if (nextIndex < communicationGameState.sessionWords.length) {
          setCommunicationGameState(prev => ({ ...prev, currentIndex: nextIndex, currentResult: null, isLoadingAnalysis: false, isRecording: false }));
      } else {
          saveCommunicationScore();
          setGameState('communication_finished');
      }
  };
  const handleTryAgainCommunication = () => {
      const { currentResult } = communicationGameState;
      if (!currentResult) return;
      setCommunicationScore(prev => ({ correct: prev.correct - (currentResult.isCorrect ? 1 : 0), total: prev.total - 1 }));
      setCommunicationGameState(prev => ({ ...prev, isRecording: false, isLoadingAnalysis: false, currentResult: null }));
  };
  
  const renderGameState = () => {
    switch(gameState) {
        case 'menu': return <WelcomeScreen 
            playerName={currentPlayer} 
            onLogin={handleLogin} 
            onLogout={handleLogout} 
            onSelect={(mode) => setGameState(mode === 'listening' ? 'listening_setup' : (mode === 'speaking' ? 'pronunciation_setup' : 'communication_setup'))} 
        />;
        
        // Listening Flow
        case 'listening_setup': return <ListeningGameSetup 
            playerName={currentPlayer!} 
            onStartGame={handleStartGame} 
            onLogout={handleLogout} 
            onViewLeaderboard={() => handleViewLeaderboard('listening_setup')} 
            onBack={() => setGameState('menu')} 
            voices={browserVoices}
            selectedVoiceURI={selectedBrowserVoiceURI}
            onVoiceChange={handleBrowserVoiceChange}
        />;
        case 'listening_playing':
            if (!sessionData) return null;
            return (
                <>
                  <div className="flex justify-between items-center mb-6 gap-4">
                       <Scoreboard correct={score.correct} total={score.total} elapsedTime={elapsedTime} />
                       <button onClick={() => setGameState('listening_setup')} className="flex items-center gap-2 py-2 px-4 bg-white/70 text-gray-700 rounded-xl shadow-md hover:bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500" aria-label="Quay về màn hình chọn cấp độ">
                          <BackIcon className="w-5 h-5" />
                          <span className="font-semibold hidden sm:inline">Quay lại</span>
                       </button>
                  </div>
                  <WordCard 
                    key={currentWordIndex} 
                    word={sessionData.words[currentWordIndex]} 
                    onCorrect={handleCorrectAnswer} 
                    onIncorrect={handleIncorrectAnswer} 
                    onNext={handleNextWord} 
                    isLastWord={currentWordIndex === sessionData.words.length - 1} 
                    difficulty={sessionData.difficulty} 
                    isSpeaking={isSpeakingTTS} 
                    onSpeak={handleSpeakWithBrowser} 
                    voices={browserVoices} 
                    selectedVoiceURI={selectedBrowserVoiceURI} 
                    onVoiceChange={handleBrowserVoiceChange}
                    speechRate={speechRate}
                    onSpeechRateChange={setSpeechRate}
                    />
                </>
            );
        case 'listening_finished': return <FinalScore score={score} onPlayAgain={() => setGameState('listening_setup')} onViewLeaderboard={() => handleViewLeaderboard('listening_setup')} />;
        
        // Pronunciation Flow
        case 'pronunciation_setup': return <PronunciationSetup onStart={handleStartPronunciationGame} onBack={() => setGameState('menu')} onViewLeaderboard={() => handleViewLeaderboard('pronunciation_setup')} />;
        case 'pronunciation_playing':
            return <PronunciationPractice
                word={pronunciationGameState.sessionWords[pronunciationGameState.currentIndex]}
                isLoading={pronunciationGameState.isLoadingAnalysis}
                isRecording={pronunciationGameState.isRecording}
                isSpeaking={isSpeakingTTS}
                result={pronunciationGameState.currentWordResult}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                onNext={handleNextPronunciationWord}
                onTryAgain={handleTryAgainPronunciation}
                onBack={() => setGameState('pronunciation_setup')}
                onSpeak={(text) => handleSpeakWithBrowser(text)}
                isLastWord={pronunciationGameState.currentIndex === pronunciationGameState.sessionWords.length - 1}
            />;
        case 'pronunciation_finished': return <PronunciationResults score={pronunciationScore} difficulty={pronunciationGameState.sessionWords[0]?.difficulty} onPlayAgain={() => setGameState('pronunciation_setup')} onBackToMenu={() => setGameState('menu')} onViewLeaderboard={() => handleViewLeaderboard('pronunciation_setup')} />;
        
        // Communication Flow
        case 'communication_setup': return <CommunicationSetup onStart={handleStartCommunicationGame} onBack={() => setGameState('menu')} onViewLeaderboard={() => handleViewLeaderboard('communication_setup')} />;
        case 'communication_playing':
            const currentCommQuestion = communicationGameState.sessionWords[communicationGameState.currentIndex];
            if (!currentCommQuestion) return null;
            return <CommunicationPractice
                question={currentCommQuestion}
                isLoading={communicationGameState.isLoadingAnalysis}
                isRecording={communicationGameState.isRecording}
                isSpeaking={isSpeakingTTS}
                result={communicationGameState.currentResult}
                onStartRecording={handleStartRecording}
                onStopRecording={handleStopRecording}
                onNext={handleNextCommunicationWord}
                onTryAgain={handleTryAgainCommunication}
                onBack={() => setGameState('communication_setup')}
                isLastWord={communicationGameState.currentIndex === communicationGameState.sessionWords.length - 1}
                onSpeak={handleSpeakWithGemini}
             />;
        case 'communication_finished': return <CommunicationResults score={communicationScore} onPlayAgain={() => setGameState('communication_setup')} onBackToMenu={() => setGameState('menu')} onViewLeaderboard={() => handleViewLeaderboard('communication_setup')} />;

        // Leaderboard
        case 'leaderboard': return <Leaderboard scores={leaderboard} currentRecordId={lastGameId} onBack={() => setGameState(leaderboardReturnState)} onClearScores={handleClearLeaderboard} />;
        
        default: return <WelcomeScreen 
            playerName={currentPlayer} 
            onLogin={handleLogin} 
            onLogout={handleLogout} 
            onSelect={(mode) => setGameState(mode === 'listening' ? 'listening_setup' : (mode === 'speaking' ? 'pronunciation_setup' : 'communication_setup'))} 
        />;
    }
  }

  const getBgClass = () => {
    if (gameState.startsWith('listening')) return 'from-blue-200 via-indigo-200 to-purple-300';
    if (gameState.startsWith('pronunciation')) return 'from-pink-200 via-rose-200 to-red-300';
    if (gameState.startsWith('communication')) return 'from-amber-200 via-orange-200 to-red-300';
    // default for login, menu, finished, leaderboard
    return 'from-yellow-200 via-pink-200 to-purple-300';
  };

  return (
    <main className={`bg-gradient-to-br ${getBgClass()} min-h-screen flex flex-col items-center justify-start p-4 pt-12 transition-all duration-700`} style={{ backgroundImage: 'radial-gradient(circle at top left, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 20%), radial-gradient(circle at bottom right, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0) 25%)' }}>
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-indigo-800 tracking-tight">L&N Vui Nhộn</h1>
          <p className="text-lg text-indigo-700 mt-2 font-semibold">Một ứng dụng giúp bé học tốt hơn.</p>
           {currentPlayer && (
            <div className="mt-4 inline-block bg-white/50 backdrop-blur-sm p-2 px-4 rounded-full text-sm font-bold text-slate-700">Xin chào, {currentPlayer}! 👋</div>
           )}
        </header>
        {renderGameState()}
        {isContributeModalOpen && (
            <ContributeWordModal onContribute={handleContributeWord} onClose={() => setIsContributeModalOpen(false)} />
        )}
      </div>
    </main>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);