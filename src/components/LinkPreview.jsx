import React, { useState, useEffect } from 'react';
import { ExternalLink, Globe } from 'lucide-react';

const LinkPreview = ({ url, title, content }) => {
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!url) return;
    
    const fetchPreview = async () => {
      setLoading(true);
      try {
        // Simple URL parsing for basic preview
        const domain = new URL(url).hostname.replace('www.', '');
        setPreview({
          title: title,
          description: content,
          domain: domain,
          url: url
        });
      } catch (error) {
        console.error('Error parsing URL:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  }, [url, title, content]);

  if (!url || loading) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block border border-gray-200 dark:border-gray-700 rounded-lg p-3 hover:border-[#BD984D] transition-colors bg-gray-50 dark:bg-gray-900/50"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 bg-[#BD984D] rounded-lg flex items-center justify-center">
          <Globe size={20} className="text-black" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate">
              {preview?.title || 'External Link'}
            </h4>
            <ExternalLink size={14} className="text-gray-400 flex-shrink-0" />
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-1">
            {preview?.description}
          </p>
          <p className="text-xs text-[#BD984D] font-medium">
            {preview?.domain}
          </p>
        </div>
      </div>
    </a>
  );
};

export default LinkPreview;