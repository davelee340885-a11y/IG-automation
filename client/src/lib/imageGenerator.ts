/**
 * 圖片生成 API 集成
 * 用於根據風格描述重新生成 Instagram 貼文圖片
 */

interface GenerateImageRequest {
  title: string;
  styleDescription: string;
  existingImageUrl?: string;
}

interface GenerateImageResponse {
  imageUrl: string;
  generatedAt: string;
  styleUsed: string;
}

/**
 * 生成新的圖片
 * @param request 圖片生成請求
 * @returns 生成的圖片 URL
 */
export async function generateImage(
  request: GenerateImageRequest
): Promise<GenerateImageResponse> {
  try {
    // 構建詳細的圖片生成 prompt
    const detailedPrompt = buildImagePrompt(request.title, request.styleDescription);

    // 調用圖片生成 API
    // 注意：這需要後端支持，或者直接調用第三方 API（如 OpenAI、Midjourney 等）
    const response = await fetch('/api/generate-image', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: detailedPrompt,
        styleDescription: request.styleDescription,
        title: request.title,
      }),
    });

    if (!response.ok) {
      throw new Error(`圖片生成失敗: ${response.statusText}`);
    }

    const data = await response.json();

    return {
      imageUrl: data.imageUrl,
      generatedAt: new Date().toISOString(),
      styleUsed: request.styleDescription,
    };
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
}

/**
 * 構建詳細的圖片生成 prompt
 */
function buildImagePrompt(title: string, styleDescription: string): string {
  const basePrompt = `
為 Healoop Instagram 貼文生成專業圖片

貼文主題：${title}

風格要求：${styleDescription}

必要元素：
- 包含 "healoop.io" 標誌或文字（右下角，小字體）
- Instagram 正方形格式（1080x1080px）
- 高質量、專業、視覺吸引力強
- 符合身心靈療癒平台的美學

設計原則：
- 顏色和諧，視覺平衡
- 清晰易讀，不過度複雜
- 傳達寧靜、療癒、專業的感覺
- 適合 Instagram 推廣
  `;

  return basePrompt.trim();
}

/**
 * 獲取預設風格的完整描述
 */
export function getPresetStyleDescription(presetName: string): string {
  const presets: { [key: string]: string } = {
    '科技感':
      '深藍色（#001f3f）和金色（#FFD700）的科技風格背景。包含神經元、電路、光線效果。現代感強，科學氛圍濃厚。適合冥想和神經科學主題。',
    '自然溫暖':
      '溫暖的自然色調（米色、淺綠、柔和橙色）。包含植物、自然光線、柔和漸變。寧靜祥和，親切感強。適合瑜伽和身心靈主題。',
    '現代簡約':
      '白色或淺灰背景（#F5F5F5），簡潔線條和幾何形狀。專業感強，清爽簡約。適合商務和科學主題。',
    '抽象藝術':
      '流動的色彩和抽象圖案，多彩漸變（紫、藍、粉紅）。富有創意和藝術感。適合創傷療癒和心靈成長主題。',
    '寧靜夜晚':
      '深色背景（深藍、深紫），星光點綴，月光效果。寧靜致遠，神秘優雅。適合睡眠和冥想主題。',
    '生活風格':
      '真實生活場景，溫馨氛圍，自然光線。親切感強，可信度高。適合正念飲食和日常生活主題。',
  };

  return presets[presetName] || '';
}

/**
 * 驗證風格描述是否有效
 */
export function validateStyleDescription(description: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!description || description.trim().length === 0) {
    errors.push('風格描述不能為空');
  }

  if (description.length < 10) {
    errors.push('風格描述太短，請提供更詳細的說明');
  }

  if (description.length > 500) {
    errors.push('風格描述太長，請簡化為 500 字以內');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 生成圖片的本地預覽 URL（用於測試）
 */
export function generateLocalPreviewUrl(title: string, style: string): string {
  // 這是一個臨時的本地預覽 URL
  // 實際使用時應該返回真實生成的圖片 URL
  const timestamp = Date.now();
  return `/images/preview_${timestamp}.png`;
}
