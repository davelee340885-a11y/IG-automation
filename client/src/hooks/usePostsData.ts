import { useState, useEffect } from 'react';

export interface Post {
  id: string;
  input: string;
  mainTitle: string;
  subtitle: string;
  content: string;
  hashtags: string;
  researchSources: string;
  imageUrl: string;
  approved: boolean;
  scheduledTime?: string;
  order: number;
}

export function usePostsData() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 從 JSON 文件載入貼文數據
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const response = await fetch('/generate_healoop_posts.json');
        if (!response.ok) throw new Error('Failed to load posts');
        
        const data = await response.json();
        const postsData = data.results.map((item: any, index: number) => ({
          id: `post-${index + 1}`,
          input: item.input,
          mainTitle: item.output.main_title,
          subtitle: item.output.subtitle,
          content: item.output.content,
          hashtags: item.output.hashtags,
          researchSources: item.output.research_sources,
          imageUrl: `/images/post${index + 1}_${getImageName(item.input)}.png`,
          approved: false,
          order: index,
        }));
        
        setPosts(postsData);
        setLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  // 更新單個貼文字段
  const updatePost = (postId: string, field: keyof Post, value: any) => {
    setPosts(posts.map(post =>
      post.id === postId ? { ...post, [field]: value } : post
    ));
  };

  // 切換貼文批准狀態
  const toggleApproval = (postId: string) => {
    updatePost(postId, 'approved', !posts.find(p => p.id === postId)?.approved);
  };

  // 重新排序貼文
  const reorderPosts = (fromIndex: number, toIndex: number) => {
    const newPosts = [...posts];
    const [removed] = newPosts.splice(fromIndex, 1);
    newPosts.splice(toIndex, 0, removed);
    
    // 更新 order 字段
    const updatedPosts = newPosts.map((post, index) => ({
      ...post,
      order: index,
    }));
    
    setPosts(updatedPosts);
  };

  // 獲取已批准的貼文（按順序）
  const getApprovedPosts = () => {
    return posts
      .filter(post => post.approved)
      .sort((a, b) => a.order - b.order);
  };

  return {
    posts,
    loading,
    error,
    updatePost,
    toggleApproval,
    reorderPosts,
    getApprovedPosts,
  };
}

function getImageName(input: string): string {
  const mapping: { [key: string]: string } = {
    '正念呼吸法': 'breathing',
    '瑜伽': 'yoga',
    '冥想': 'meditation_tech',
    '睡眠': 'sleep',
    '創傷': 'trauma',
    '飲食': 'mindful_eating',
  };

  for (const [key, value] of Object.entries(mapping)) {
    if (input.includes(key)) return value;
  }

  return 'post';
}
