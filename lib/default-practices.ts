import type { D1Database } from './db';
import { createPractice } from './practice-store';

export interface DefaultPracticeSeed {
  name: string;
  description: string;
  targetKind: 'count' | 'time';
  target: number;
  targetSeconds: number;
  idleSeconds: number;
  minSeconds: number;
  prompts: string[];
}

export const DEFAULT_PRACTICES: readonly DefaultPracticeSeed[] = [
  {
    name: '阿弥陀佛',
    description: '',
    targetKind: 'count',
    target: 10000,
    targetSeconds: 0,
    idleSeconds: 20,
    minSeconds: 50,
    prompts: [
      '专心听自己念的声音',
      '别胡思乱想别的事',
      '别的事先放一边',
      '就听佛号这声音',
      '不要去想别的画面',
      '心神安在佛号上',
      '凝神聆听每一字',
      '不用担心其他事情',
      '念佛会越来越好',
    ],
  },
  {
    name: '早上发愿',
    description: '',
    targetKind: 'count',
    target: 10000,
    targetSeconds: 0,
    idleSeconds: 20,
    minSeconds: 50,
    prompts: [
      '愿我今日',
      '不刷短视频',
      '不妄念',
      '愿诸众生',
      '不受邪祟蛊惑',
      '得闻正法',
      '奉行正法',
    ],
  },
];

export async function seedDefaultPractices(db: D1Database, owner: string): Promise<void> {
  for (const seed of DEFAULT_PRACTICES) {
    await createPractice(db, owner, seed);
  }
}
