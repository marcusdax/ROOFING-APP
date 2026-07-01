import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  ImageIcon,
  Wand2,
  Layers,
  ArrowRight,
  Eye,
  Download,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import {
  uploadScene,
  submitRoofJob,
  pollJob,
  type SceneResponse,
  type JobResponse,
} from '@/api/pive';

const ROOF_MATERIALS = [
  { id: 'architectural_shingles', label: 'Architectural Shingles', color: '#3d3d3d' },
  { id: 'metal_standing_seam', label: 'Metal Standing Seam', color: '#64748b' },
  { id: 'clay_tile', label: 'Clay Tile', color: '#c2410c' },
  { id: 'slate', label: 'Natural Slate', color: '#1e293b' },
  { id: 'wood_shake', label: 'Wood Shake', color: '#92400e' },
  { id: 'cool_white', label: 'Cool White TPO', color: '#f8fafc' },
];

export default function RoofScope() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scene, setScene] = useState<SceneResponse | null>(null);
  const [job, setJob] = useState<JobResponse | null>(null);
  const [selectedMaterial, setSelectedMaterial] = useState(ROOF_MATERIALS[0]);
  const [intensity, setIntensity] = useState(0.28);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [afterUrl, setAfterUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileSelect = async (selectedFile: File) => {
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setScene(null);
    setJob(null);
    setAfterUrl(null);
    setError(null);

    setLoading(true);
    try {
      const uploaded = await uploadScene(selectedFile);
      setScene(uploaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith('image/')) {
      handleFileSelect(dropped);
    }
  };

  const handleRender = async () => {
    if (!scene) return;
    setLoading(true);
    setError(null);

    try {
      const prompt = `Replace the roof with ${selectedMaterial.label.toLowerCase()} roofing`;
      const submitted = await submitRoofJob(scene.uploadId, prompt, selectedMaterial.label);
      setJob(submitted);
      const completed = await pollJob(submitted.jobId);
      setJob(completed);
      if (completed.status === 'done' && completed.result) {
        // Bust cache so re-renders show updates
        setAfterUrl(`${completed.result.afterUrl}&t=${Date.now()}`);
      } else {
        setError('Render job failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Render failed');
    } finally {
      setLoading(false);
    }
  };

  const hasDetectedRoof = scene?.detectedRegions?.roof || scene?.layers?.some((l) => l.category === 'roof');

  return (
    <div className="min-h-full p-6 lg:p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[#c9a227]/10">
            <Wand2 className="w-6 h-6 text-[#c9a227]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#f8fafc]">RoofScope AI</h1>
            <p className="text-sm text-[#94a3b8]">
              Upload a property photo, detect the roof, and visualize material upgrades.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Upload + Controls */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="xl:col-span-1 space-y-6"
        >
          <Card className="bg-[#0B1021] border-[rgba(148,163,184,0.08)]">
            <CardHeader>
              <CardTitle className="text-[#f8fafc] text-base font-semibold flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#c9a227]" />
                Property Photo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors',
                  previewUrl
                    ? 'border-[#c9a227]/30 hover:border-[#c9a227]/60'
                    : 'border-[rgba(148,163,184,0.15)] hover:border-[rgba(148,163,184,0.35)]'
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                />
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg object-contain"
                  />
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-full bg-[rgba(148,163,184,0.08)] flex items-center justify-center">
                      <Upload className="w-5 h-5 text-[#94a3b8]" />
                    </div>
                    <p className="text-sm text-[#94a3b8]">
                      Drop a property photo here or click to browse
                    </p>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-sm text-red-400 bg-red-500/10 p-3 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                  {error}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#0B1021] border-[rgba(148,163,184,0.08)]">
            <CardHeader>
              <CardTitle className="text-[#f8fafc] text-base font-semibold flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#c9a227]" />
                Material Selection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                {ROOF_MATERIALS.map((material) => (
                  <button
                    key={material.id}
                    onClick={() => setSelectedMaterial(material)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-lg text-left text-xs transition-all border',
                      selectedMaterial.id === material.id
                        ? 'bg-[#c9a227]/10 border-[#c9a227]/40 text-[#f8fafc]'
                        : 'bg-transparent border-[rgba(148,163,184,0.08)] text-[#94a3b8] hover:border-[rgba(148,163,184,0.25)]'
                    )}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/10"
                      style={{ backgroundColor: material.color }}
                    />
                    {material.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-[#94a3b8]">
                  <span>Tint Intensity</span>
                  <span>{Math.round(intensity * 100)}%</span>
                </div>
                <Slider
                  value={[intensity]}
                  min={0.1}
                  max={0.6}
                  step={0.02}
                  onValueChange={(v) => setIntensity(v[0])}
                />
              </div>

              <Button
                onClick={handleRender}
                disabled={!scene || loading}
                className="w-full bg-[#c9a227] hover:bg-[#b8941f] text-[#0f172a] font-semibold"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 mr-2" />
                    Visualize Roof
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Preview */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="xl:col-span-2"
        >
          <Card className="h-full bg-[#0B1021] border-[rgba(148,163,184,0.08)]">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-[#f8fafc] text-base font-semibold flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#c9a227]" />
                Detection Preview
              </CardTitle>
              {scene && (
                <Badge
                  variant="outline"
                  className={cn(
                    'text-xs',
                    hasDetectedRoof
                      ? 'border-emerald-500/30 text-emerald-400'
                      : 'border-amber-500/30 text-amber-400'
                  )}
                >
                  {hasDetectedRoof ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Roof detected
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3 h-3 mr-1" /> No roof found
                    </>
                  )}
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              {!previewUrl ? (
                <div className="h-96 rounded-xl border border-[rgba(148,163,184,0.08)] bg-[rgba(148,163,184,0.03)] flex flex-col items-center justify-center text-[#94a3b8]">
                  <ImageIcon className="w-10 h-10 mb-3 opacity-40" />
                  <p className="text-sm">Upload a photo to see AI roof detection</p>
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-[rgba(148,163,184,0.08)] bg-black">
                  {loading && !afterUrl && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
                      <RefreshCw className="w-8 h-8 text-[#c9a227] animate-spin mb-3" />
                      <p className="text-sm text-[#f8fafc]">
                        {job ? 'Rendering visualization…' : 'Uploading & detecting roof…'}
                      </p>
                      {job && (
                        <div className="w-64 mt-4">
                          <Progress value={job.status === 'done' ? 100 : 60} />
                        </div>
                      )}
                    </div>
                  )}

                  <div className="relative">
                    <img
                      src={afterUrl || previewUrl}
                      alt="Roof visualization"
                      className="w-full max-h-[600px] object-contain"
                    />

                    {scene && !afterUrl && scene.detectedRegions?.roof && (
                      <div
                        className="absolute border-2 border-[#c9a227] bg-[#c9a227]/10 pointer-events-none"
                        style={{
                          left: `${(scene.detectedRegions.roof.x / 640) * 100}%`,
                          top: `${(scene.detectedRegions.roof.y / 480) * 100}%`,
                          width: `${(scene.detectedRegions.roof.w / 640) * 100}%`,
                          height: `${(scene.detectedRegions.roof.h / 480) * 100}%`,
                        }}
                      >
                        <span className="absolute -top-6 left-0 bg-[#c9a227] text-[#0f172a] text-[10px] font-bold px-2 py-0.5 rounded">
                          ROOF {(scene.detectedRegions.roof.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {afterUrl && scene && (
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setAfterUrl(null)}
                    className="border-[rgba(148,163,184,0.15)] text-[#94a3b8] hover:text-[#f8fafc]"
                  >
                    <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
                    Show Original
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const a = document.createElement('a');
                      a.href = afterUrl;
                      a.download = `roofscope-${scene.uploadId}.jpg`;
                      a.click();
                    }}
                    className="border-[rgba(148,163,184,0.15)] text-[#94a3b8] hover:text-[#f8fafc]"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Render
                  </Button>
                  <span className="text-xs text-[#94a3b8]">
                    Rendered with {selectedMaterial.label}
                  </span>
                </div>
              )}

              {scene?.layers && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                    Detected Layers
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {scene.layers.map((layer) => (
                      <Badge
                        key={layer.layerId}
                        variant="outline"
                        className="border-[rgba(148,163,184,0.15)] text-[#94a3b8]"
                      >
                        {layer.label} ({(layer.confidence * 100).toFixed(0)}%)
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
