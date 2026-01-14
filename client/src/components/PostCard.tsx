import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ChevronDown, ChevronUp, Edit2, Check, Wand2, Send } from 'lucide-react';
import { ImageStyleEditor } from '@/components/ImageStyleEditor';
import { PublishNowDialog } from '@/components/PublishNowDialog';
import type { Post } from '@/hooks/usePostsData';

interface PostCardProps {
  post: Post;
  onUpdate: (field: keyof Post, value: any) => void;
  onToggleApproval: () => void;
  onPublish?: (postId: string) => void;
}

export function PostCard({ post, onUpdate, onToggleApproval, onPublish }: PostCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<{ [key: string]: string }>({});
  const [styleEditorOpen, setStyleEditorOpen] = useState(false);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);

  const handleStartEdit = (field: string, value: string) => {
    setEditingField(field);
    setEditValues({ ...editValues, [field]: value });
  };

  const handleSaveEdit = (field: keyof Post) => {
    const value = editValues[field];
    if (value !== undefined) {
      onUpdate(field, value);
    }
    setEditingField(null);
  };

  const handleCancelEdit = () => {
    setEditingField(null);
  };

  const renderEditableField = (
    label: string,
    field: keyof Post,
    value: string,
    isTextarea: boolean = false
  ) => {
    const isEditing = editingField === field;

    return (
      <div className="space-y-2 border-l-4 border-blue-200 pl-4 py-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-600">{label}</label>
          {isEditing ? (
            <div className="flex gap-2">
              <button
                onClick={() => handleSaveEdit(field)}
                className="p-1 hover:bg-green-100 rounded transition"
                title="Save"
              >
                <Check className="w-4 h-4 text-green-600" />
              </button>
              <button
                onClick={handleCancelEdit}
                className="p-1 hover:bg-red-100 rounded transition"
                title="Cancel"
              >
                <span className="text-red-600">✕</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleStartEdit(field, value)}
              className="p-1 hover:bg-blue-100 rounded transition"
              title="Edit"
            >
              <Edit2 className="w-4 h-4 text-blue-600" />
            </button>
          )}
        </div>

        {isEditing ? (
          isTextarea ? (
            <Textarea
              value={editValues[field] || ''}
              onChange={(e) =>
                setEditValues({ ...editValues, [field]: e.target.value })
              }
              className="min-h-24"
              autoFocus
            />
          ) : (
            <Input
              value={editValues[field] || ''}
              onChange={(e) =>
                setEditValues({ ...editValues, [field]: e.target.value })
              }
              autoFocus
            />
          )
        ) : (
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{value}</p>
        )}
      </div>
    );
  };

  return (
    <Card className={`transition-all ${post.approved ? 'border-green-400 bg-green-50' : 'border-gray-200'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Checkbox
                checked={post.approved}
                onCheckedChange={onToggleApproval}
                className="w-5 h-5"
              />
              <CardTitle className="text-lg">{post.mainTitle}</CardTitle>
            </div>
            <p className="text-sm text-gray-500">Post #{post.order + 1}</p>
          </div>
          <div className="flex items-center gap-2">
            {post.approved && (
              <button
                onClick={() => setPublishDialogOpen(true)}
                className="p-2 hover:bg-blue-100 rounded transition" 
                title="即時發佈此貼文"
              >
                <Send className="w-5 h-5 text-blue-600" />
              </button>
            )}
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-2 hover:bg-gray-100 rounded transition"
            >
              {expanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-4 border-t pt-4">
          {/* 圖片預覽 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-600">圖片預覽</label>
              <button
                onClick={() => setStyleEditorOpen(true)}
                className="flex items-center gap-1 px-3 py-1 text-sm font-medium text-purple-600 hover:bg-purple-100 rounded transition"
                title="編輯圖片風格"
              >
                <Wand2 className="w-4 h-4" />
                編輯風格
              </button>
            </div>
            <div className="bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={post.imageUrl}
                alt={post.mainTitle}
                className="w-full h-auto max-h-96 object-cover"
              />
            </div>
          </div>

          {/* 主標題 */}
          {renderEditableField('主標題', 'mainTitle', post.mainTitle)}

          {/* 副標題 */}
          {renderEditableField('副標題', 'subtitle', post.subtitle)}

          {/* 內容 */}
          {renderEditableField('貼文內容', 'content', post.content, true)}

          {/* Hashtags */}
          {renderEditableField('Hashtags', 'hashtags', post.hashtags, true)}

          {/* 研究來源 */}
          <div className="space-y-2 border-l-4 border-gray-200 pl-4 py-2">
            <label className="text-sm font-medium text-gray-600">研究來源</label>
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {post.researchSources}
            </p>
          </div>

          {/* 預覽 */}
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-sm mb-2">Instagram 預覽</h4>
            <div className="bg-white rounded border border-gray-300 p-3 text-sm">
              <p className="font-bold mb-2">{post.mainTitle}</p>
              <p className="text-gray-600 mb-2">{post.subtitle}</p>
              <p className="text-gray-700 mb-2 line-clamp-3">{post.content}</p>
              <p className="text-blue-600 text-xs">{post.hashtags}</p>
            </div>
          </div>

          {/* 圖片風格編輯對話框 */}
          <ImageStyleEditor
            open={styleEditorOpen}
            onOpenChange={setStyleEditorOpen}
            currentImageUrl={post.imageUrl}
            currentTitle={post.mainTitle}
            onImageGenerated={(newImageUrl) => {
              onUpdate('imageUrl', newImageUrl);
            }}
          />
        </CardContent>
      )}

      {/* 即時發佈對話框 */}
      <PublishNowDialog
        open={publishDialogOpen}
        onOpenChange={setPublishDialogOpen}
        post={post}
        onPublished={(postId) => {
          setPublishDialogOpen(false);
          if (onPublish) {
            onPublish(postId);
          }
        }}
      />
    </Card>
  );
}
