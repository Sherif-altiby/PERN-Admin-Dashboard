"use client";

import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from "@/constants";
import { Trash, UploadCloud } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { Button } from "./ui/button";
import { UploadWidgetProps, UploadWidgetValue } from "@/types";

/**
 * Interface for the internal widget instance
 */
interface CloudinaryWidgetInstance {
  open: () => void;
  destroy?: () => Promise<void>;
}

function UploadWidget({
  value = null,
  onChange,
  disabled = false,
}: UploadWidgetProps) {
  // Refs
  const widgetRef = useRef<CloudinaryWidgetInstance | null>(null);
  const onChangeRef = useRef(onChange);

  // State
  const [preview, setPreview] = useState<UploadWidgetValue | null>(value);
  const [deleteToken, setDeleteToken] = useState<string | null>(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Sync onChange prop to ref to avoid stale closures
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Sync external value to internal preview
  useEffect(() => {
    setPreview(value);
    if (!value) setDeleteToken(null);
  }, [value]);

  /**
   * Initialize Widget
   * Uses local casting to (window as any) to bypass the TS(2717) conflict
   */
  const initializeWidget = () => {
    const _window = window as any;

    if (!_window.cloudinary || widgetRef.current) return;

    try {
      widgetRef.current = _window.cloudinary.createUploadWidget(
        {
          cloudName: CLOUDINARY_CLOUD_NAME,
          uploadPreset: CLOUDINARY_UPLOAD_PRESET,
          multiple: false,
          folder: "uploads",
          maxFileSize: 5_000_000,
          clientAllowedFormats: ["png", "jpg", "jpeg"],
        },
        (error: any, result: any) => {
          if (!error && result.event === "success") {
            const payload: UploadWidgetValue = {
              url: result.info.secure_url,
              publicId: result.info.public_id,
            };

            setPreview(payload);
            setDeleteToken(result.info.delete_token ?? null);
            onChangeRef.current?.(payload);
          }
        }
      );
    } catch (err) {
      console.error("Cloudinary Widget error:", err);
    }
  };

  const openWidget = () => {
    if (disabled) return;
    
    // If script loaded but widget not yet created, create it now
    if (!widgetRef.current && (window as any).cloudinary) {
      initializeWidget();
    }
    
    widgetRef.current?.open();
  };

  const removeFromCloudinary = async () => {
    if (!preview) return;
    setIsRemoving(true);

    try {
      if (deleteToken) {
        const params = new URLSearchParams();
        params.append("token", deleteToken);
        await fetch(
          `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/delete_by_token`,
          { method: "POST", body: params }
        );
      }
    } catch (error) {
      console.error("Failed to remove image:", error);
    } finally {
      setPreview(null);
      setDeleteToken(null);
      onChangeRef.current?.(null);
      setIsRemoving(false);
    }
  };

  return (
    <div className="space-y-2">
      <Script
        src="https://upload-widget.cloudinary.com/latest/global/all.js"
        strategy="afterInteractive"
        onLoad={() => {
          setIsLoaded(true);
          initializeWidget();
        }}
      />

      {preview ? (
        <div className="relative w-40 h-40 rounded-md overflow-hidden border group">
          <img 
            src={preview.url} 
            alt="Uploaded" 
            className="object-cover w-full h-full" 
          />
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          <Button
            type="button"
            size="icon"
            variant="destructive"
            className="absolute top-1 right-1 h-7 w-7"
            onClick={removeFromCloudinary}
            disabled={isRemoving || disabled}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          className={`
            border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center transition
            ${disabled 
              ? "opacity-50 cursor-not-allowed bg-slate-50" 
              : "cursor-pointer hover:bg-slate-50 border-slate-300 hover:border-slate-400"
            }
          `}
          role="button"
          tabIndex={0}
          onClick={openWidget}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openWidget();
            }
          }}
        >
          <UploadCloud className="h-10 w-10 text-slate-400 mb-2" />
          <div className="text-center">
            <p className="text-sm font-semibold text-slate-600">
              {isLoaded ? "Click to upload" : "Loading widget..."}
            </p>
            <p className="text-xs text-slate-400">PNG or JPG up to 5MB</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default UploadWidget;