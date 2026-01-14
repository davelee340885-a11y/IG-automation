/**
 * Instagram 發佈服務
 * 集成真實的 Instagram Graph API
 */

// Instagram API 配置
const INSTAGRAM_GRAPH_API_VERSION = 'v24.0';
const INSTAGRAM_GRAPH_API_BASE = `https://graph.instagram.com/${INSTAGRAM_GRAPH_API_VERSION}`;

// 從環境變數讀取認證信息
const INSTAGRAM_ACCESS_TOKEN = import.meta.env.VITE_INSTAGRAM_ACCESS_TOKEN || 'EAAT7IzaTOnYBQTqfcaZAsWX7xqc3WJzt6QHSjyp3DvZCf6FPuFvFZCqsputLoOR55KWV33TwdWByA53BZBqVm8IJO7RBOiMeCG2I01dssbKKBQXjthoWBcCZAPZBMB7tVHlbIZBOVoA49yiE0heSbi5QgzssYrZCqV4hgLPT4j8Mw25d9HctiSN1WnMQDuu2jJJgDmqD4Um9oZBhCAnHWTPxvwidP4lcXWEoEv6KWQ6b6s57yywTUz8Y2dFkR9Plf3Nm90uv7qzkB1bHkCOZAkxcjK';
const INSTAGRAM_ACCOUNT_ID = import.meta.env.VITE_INSTAGRAM_ACCOUNT_ID || '17841478222717835';

interface PublishRequest {
  postId: string;
  imageUrl: string;
  caption: string;
  title: string;
}

interface PublishResponse {
  success: boolean;
  mediaId?: string;
  postUrl?: string;
  message: string;
}

/**
 * 創建媒體容器
 */
async function createMediaContainer(
  imageUrl: string,
  caption: string
): Promise<string | null> {
  try {
    const response = await fetch(
      `${INSTAGRAM_GRAPH_API_BASE}/${INSTAGRAM_ACCOUNT_ID}/media`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image_url: imageUrl,
          caption: caption,
          access_token: INSTAGRAM_ACCESS_TOKEN,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `創建媒體容器失敗: ${errorData.error?.message || response.statusText}`
      );
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error('Create media container error:', error);
    throw error;
  }
}

/**
 * 檢查媒體容器狀態
 */
async function checkMediaStatus(creationId: string): Promise<string> {
  try {
    const response = await fetch(
      `${INSTAGRAM_GRAPH_API_BASE}/${creationId}?fields=status&access_token=${INSTAGRAM_ACCESS_TOKEN}`
    );

    if (!response.ok) {
      throw new Error(`檢查媒體狀態失敗: ${response.statusText}`);
    }

    const data = await response.json();
    return data.status;
  } catch (error) {
    console.error('Check media status error:', error);
    throw error;
  }
}

/**
 * 發佈媒體
 */
async function publishMedia(creationId: string): Promise<string> {
  try {
    const response = await fetch(
      `${INSTAGRAM_GRAPH_API_BASE}/${INSTAGRAM_ACCOUNT_ID}/media_publish`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          creation_id: creationId,
          access_token: INSTAGRAM_ACCESS_TOKEN,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        `發佈媒體失敗: ${errorData.error?.message || response.statusText}`
      );
    }

    const data = await response.json();
    return data.id;
  } catch (error) {
    console.error('Publish media error:', error);
    throw error;
  }
}

/**
 * 發佈貼文到 Instagram
 * 調用真實的 Instagram Graph API
 */
export async function publishPostToInstagram(
  request: PublishRequest
): Promise<PublishResponse> {
  try {
    console.log('📤 開始發佈貼文到 Instagram...');

    // 步驟 1：創建媒體容器
    console.log('📦 創建媒體容器...');
    const creationId = await createMediaContainer(
      request.imageUrl,
      request.caption
    );

    if (!creationId) {
      throw new Error('媒體容器創建失敗');
    }

    console.log(`✅ 媒體容器已創建: ${creationId}`);

    // 步驟 2：等待媒體處理完成
    console.log('⏳ 等待媒體處理...');
    let status = 'IN_PROGRESS';
    let attempts = 0;
    const maxAttempts = 10;

    while (status === 'IN_PROGRESS' && attempts < maxAttempts) {
      await new Promise((resolve) => setTimeout(resolve, 2000)); // 等待 2 秒
      status = await checkMediaStatus(creationId);
      attempts++;
      console.log(`   狀態: ${status}, 嘗試次數: ${attempts}/${maxAttempts}`);
    }

    if (status !== 'FINISHED') {
      throw new Error(
        `媒體處理超時或失敗。最終狀態: ${status}`
      );
    }

    console.log('✅ 媒體處理完成');

    // 步驟 3：發佈媒體
    console.log('📤 發佈媒體...');
    const mediaId = await publishMedia(creationId);

    if (!mediaId) {
      throw new Error('媒體發佈失敗');
    }

    console.log(`✅ 媒體已發佈: ${mediaId}`);

    // 生成 Instagram 貼文 URL
    const postUrl = `https://www.instagram.com/p/${mediaId}/`;

    return {
      success: true,
      mediaId,
      postUrl,
      message: '貼文已成功發佈到 Instagram！',
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '發佈失敗';
    console.error('Publish error:', error);

    return {
      success: false,
      message: errorMessage,
    };
  }
}

/**
 * 驗證發佈請求
 */
export function validatePublishRequest(request: PublishRequest): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!request.postId) {
    errors.push('缺少 postId');
  }

  if (!request.imageUrl) {
    errors.push('缺少圖片 URL');
  }

  if (!request.caption || request.caption.trim().length === 0) {
    errors.push('缺少貼文內容');
  }

  if (!request.title || request.title.trim().length === 0) {
    errors.push('缺少貼文標題');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * 記錄發佈歷史
 */
export function logPublishHistory(
  postId: string,
  mediaId: string,
  timestamp: Date
): void {
  const history = getPublishHistory();
  history.push({
    postId,
    mediaId,
    timestamp: timestamp.toISOString(),
  });

  // 只保留最近 100 條記錄
  if (history.length > 100) {
    history.shift();
  }

  localStorage.setItem('publish_history', JSON.stringify(history));
}

/**
 * 獲取發佈歷史
 */
export function getPublishHistory(): Array<{
  postId: string;
  mediaId: string;
  timestamp: string;
}> {
  try {
    const history = localStorage.getItem('publish_history');
    return history ? JSON.parse(history) : [];
  } catch {
    return [];
  }
}

/**
 * 清除發佈歷史
 */
export function clearPublishHistory(): void {
  localStorage.removeItem('publish_history');
}
