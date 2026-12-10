import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { getProductImageList } from '../data/assetImages';
import { Product } from '../types';

interface ProductVisualProps {
  product: Pick<Product, 'name' | 'imageUrl' | 'images' | 'svgVariant' | 'category'>;
  imageIndex?: number;
  showCountBadge?: boolean;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  imageIndex = 0,
  showCountBadge = false,
  className = '',
}) => {
  const imageList = getProductImageList(product);
  const src = imageList[imageIndex] ?? imageList[0];
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  if (src && !imgError) {
    return (
      <div className="relative w-full h-full">
        <img
          src={src}
          alt={product.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className={`w-full h-full object-cover ${className}`}
        />
        {showCountBadge && imageList.length > 1 && (
          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-stone-950/75 text-white text-[10px] font-mono backdrop-blur-xs">
            1/{imageList.length} photos
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-stone-100 flex flex-col items-center justify-center p-4 relative overflow-hidden text-stone-400 ${className}`}
    >
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 25%, var(--app-primary) 0%, transparent 55%)',
        }}
      />
      <ImageOff className="w-7 h-7 relative z-10 text-stone-400 mb-1.5" />
      <span className="relative z-10 text-[11px] font-medium text-stone-500 text-center">
        {product.category}
      </span>
    </div>
  );
};
