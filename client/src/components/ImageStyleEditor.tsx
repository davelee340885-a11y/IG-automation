import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { generateImage, getPresetStyleDescription, validateStyleDescription } from '@/lib/imageGenerator';

interface ImageStyleEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentImageUrl: string;
  currentTitle: string;
  onImageGenerated: (newImageUrl: string) => void;
}

export function ImageStyleEditor({
  open,
  onOpenChange,
  currentImageUrl,
  currentTitle,
  onImageGenerated,
}: ImageStyleEditorProps) {
  const [styleDescription, setStyleDescription] = useState('');
  const [generating, setGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentImageUrl);

  const stylePresets = [
    {
      name: '科技感',
      description: '深藍色科技背景，金色文字，現代感強，適合冥想和神經科學主題',
    },
    {
      name: '自然溫暖',
      description: '溫暖的自然色調，柔和光線，寧靜祥和，適合瑜伽和身心靈主題',
    },
    {
      name: '現代簡約',
      description: '白色或淺灰背景，簡潔線條，專業感強，適合商務和科學主題',
    },
    {
      name: '抽象藝術',
      description: '流動的色彩，抽象圖案，富有創意，適合創傷療癒和心靈成長主題',
    },
    {
      name: '寧靜夜晚',
      description: '深色背景，星光點綴，寧靜致遠，適合睡眠和冥想主題',
    },
    {
      name: '生活風格',
      description: '真實場景，溫馨氛圍，親切感強，適合正念飲食和日常生活主題',
    },
  ];

  const handleApplyPreset = (presetName: string) => {
    const description = getPresetStyleDescription(presetName);
    setStyleDescription(description);
    toast.success(`已選擇「${presetName}」風格`);
  };

  const handleGenerateImage = async () => {
    // 驗證風格描述
    const validation = validateStyleDescription(styleDescription);
    if (!validation.valid) {
      validation.errors.forEach(error => toast.error(error));
      return;
    }

    setGenerating(true);
    try {
      toast.loading('圖片生成中... 請稍候（可能需要 30-60 秒）');
      
      // 調用圖片生成 API
      const result = await generateImage({
        title: currentTitle,
        styleDescription: styleDescription,
        existingImageUrl: currentImageUrl,
      });

      setPreviewUrl(result.imageUrl);
      toast.success('圖片已生成！');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '圖片生成失敗';
      toast.error(errorMessage);
      console.error('Image generation error:', error);
    } finally {
      setGenerating(false);
    }
  };

  const handleApplyImage = () => {
    onImageGenerated(previewUrl);
    onOpenChange(false);
    toast.success('圖片已更新');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            編輯圖片風格
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* 當前圖片預覽 */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">當前圖片</Label>
            <div className="bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={previewUrl}
                alt="Current"
                className="w-full h-auto max-h-64 object-cover"
              />
            </div>
          </div>

          {/* 風格預設 */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">快速風格選擇</Label>
            <div className="grid grid-cols-2 gap-2">
              {stylePresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleApplyPreset(preset.name)}
                  className="p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition text-left"
                >
                  <p className="font-semibold text-sm text-gray-900">{preset.name}</p>
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{preset.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 自訂風格描述 */}
          <div className="space-y-2">
            <Label htmlFor="style-description" className="text-sm font-medium">
              自訂風格描述
            </Label>
            <Textarea
              id="style-description"
              placeholder="例如：深藍色背景，金色文字，科技感強，包含神經元圖案，適合冥想主題..."
              value={styleDescription}
              onChange={(e) => setStyleDescription(e.target.value)}
              className="min-h-24"
            />
            <p className="text-xs text-gray-500">
              詳細描述您想要的圖片風格、顏色、元素等，越詳細越好
            </p>
          </div>

          {/* 生成按鈕 */}
          <Button
            onClick={handleGenerateImage}
            disabled={generating || !styleDescription.trim()}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 mr-2" />
                生成新圖片
              </>
            )}
          </Button>

          {/* 提示信息 */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-900">
              💡 <strong>提示：</strong>圖片將使用 AI 生成，請確保風格描述清晰具體。生成後可以預覽效果再決定是否應用。
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            取消
          </Button>
          <Button
            onClick={handleApplyImage}
            disabled={previewUrl === currentImageUrl}
            className="bg-green-600 hover:bg-green-700"
          >
            應用新圖片
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
