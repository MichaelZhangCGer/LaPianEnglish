
import { SubtitleItem } from '../types';

export const parseSrt = (content: string): SubtitleItem[] => {
  const items: SubtitleItem[] = [];
  const blocks = content.trim().split(/\n\s*\n/);

  for (const block of blocks) {
    const lines = block.split('\n');
    if (lines.length >= 3) {
      const idStr = lines[0].trim();
      const timeStr = lines[1].trim();
      const text = lines.slice(2).join(' ').trim();

      const timeMatch = timeStr.match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})/);
      
      if (timeMatch) {
        items.push({
          id: parseInt(idStr),
          startTime: parseTimestamp(timeMatch[1]),
          endTime: parseTimestamp(timeMatch[2]),
          text: text
        });
      }
    }
  }
  return items;
};

const parseTimestamp = (timestamp: string): number => {
  const [time, ms] = timestamp.split(',');
  const [hh, mm, ss] = time.split(':').map(Number);
  return (hh * 3600000) + (mm * 60000) + (ss * 1000) + parseInt(ms);
};
