import { Injectable, Logger } from '@nestjs/common';
import { createWorker } from 'tesseract.js';

// إزالة الحركات (التشكيل) وعلامة التطويل من النص العربي قبل المطابقة
const ARABIC_DIACRITICS = /[ً-ٰٟـ]/g;
// أي شيء عدا الحروف الإنجليزية والعربية يُعتبر فاصلاً بين الكلمات
const NON_WORD = /[^a-zA-Z؀-ۿ]+/;
const MATCH_THRESHOLD = 0.6;

@Injectable()
export class IdCardVerificationService {
  private readonly logger = new Logger(IdCardVerificationService.name);

  /** يستخرج النص من صورة البطاقة عبر OCR (عربي + إنجليزي) */
  async extractText(imagePath: string): Promise<string> {
    const worker = await createWorker(['ara', 'eng']);
    try {
      const { data } = await worker.recognize(imagePath);
      return data.text ?? '';
    } catch (error) {
      this.logger.warn(`فشل استخراج نص البطاقة: ${error}`);
      return '';
    } finally {
      await worker.terminate();
    }
  }

  /** يتحقق من ظهور اسم الحِرفي (أو أغلب أجزائه) داخل النص المستخرج من البطاقة */
  namesMatch(ocrText: string, fullName: string): boolean {
    const ocrTokens = this.tokenize(ocrText);
    const nameTokens = this.tokenize(fullName);
    if (nameTokens.length === 0 || ocrTokens.length === 0) return false;

    const matchedCount = nameTokens.filter((token) =>
      ocrTokens.some((ocrToken) => this.isSimilar(token, ocrToken)),
    ).length;

    return matchedCount / nameTokens.length >= MATCH_THRESHOLD;
  }

  private tokenize(text: string): string[] {
    return this.normalize(text)
      .split(NON_WORD)
      .filter((token) => token.length > 1);
  }

  private normalize(text: string): string {
    return text
      .replace(ARABIC_DIACRITICS, '')
      .replace(/[أإآ]/g, 'ا') // أ إ آ -> ا
      .replace(/ى/g, 'ي') // ى -> ي
      .replace(/ة/g, 'ه') // ة -> ه
      .toLowerCase();
  }

  private isSimilar(a: string, b: string): boolean {
    if (a === b) return true;
    if (a.length < 3 || b.length < 3) return false;
    return this.levenshtein(a, b) <= 1;
  }

  private levenshtein(a: string, b: string): number {
    const rows = a.length + 1;
    const cols = b.length + 1;
    const dp: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));

    for (let i = 0; i < rows; i++) dp[i][0] = i;
    for (let j = 0; j < cols; j++) dp[0][j] = j;

    for (let i = 1; i < rows; i++) {
      for (let j = 1; j < cols; j++) {
        dp[i][j] =
          a[i - 1] === b[j - 1]
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }

    return dp[a.length][b.length];
  }
}
