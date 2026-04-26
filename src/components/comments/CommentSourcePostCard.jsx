import React, { useState } from 'react';
import { ExternalLink, Heart, MessageCircle, Share2 } from 'lucide-react';
import PlatformIcon, { getPlatformLabel } from './PlatformIcon';
import { formatNumber, formatTimestamp } from './commentsDemoData';

const POST_TYPE_LABEL = {
  feed:   'Post',
  reel:   'Reel',
  story:  'Story',
  ad:     'Ad',
  review: 'Bewertung',
};

export default function CommentSourcePostCard({ source, platform }) {
  const [hov, setHov] = useState(false);
  if (!source) return null;

  const typeLabel = POST_TYPE_LABEL[source.postType] || 'Post';

  return (
    <div style={{
      display: 'flex', gap: 14,
      padding: 12,
      background: '#FAFBFC',
      border: '1px solid rgba(226,232,240,0.8)',
      borderRadius: 10,
      margin: '12px 16px 0',
    }}>
      {/* Thumbnail */}
      <a
        href={source.postUrl} target="_blank" rel="noreferrer"
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          flexShrink: 0, width: 72, height: 72,
          borderRadius: 8, overflow: 'hidden',
          background: '#F1F5F9', position: 'relative',
          display: 'block',
          transition: 'transform 180ms cubic-bezier(.2,.8,.2,1)',
          transform: hov ? 'translateY(-2px)' : 'translateY(0)',
          boxShadow: hov ? '0 6px 16px rgba(15,23,42,0.10)' : '0 1px 2px rgba(15,23,42,0.04)',
        }}
      >
        {source.postThumbnail && (
          <img
            src={source.postThumbnail} alt=""
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }}
          />
        )}
        <span style={{
          position: 'absolute', top: 4, left: 4,
          display: 'inline-flex', alignItems: 'center',
          width: 16, height: 16, borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 1px 2px rgba(15,23,42,0.20)',
          overflow: 'hidden',
        }}>
          <PlatformIcon platform={platform} size={16} mono={false} />
        </span>
      </a>

      {/* Meta */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
          <span style={{
            fontSize: 11, fontWeight: 600, color: '#64748B',
            textTransform: 'uppercase', letterSpacing: '0.05em',
          }}>
            {getPlatformLabel(platform)} · {typeLabel}
          </span>
          <span style={{ fontSize: 11, color: '#94A3B8' }}>
            · vor {formatTimestamp(source.postedAt)}
          </span>
          <div style={{ flex: 1 }} />
          <a
            href={source.postUrl} target="_blank" rel="noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              fontSize: 11, fontWeight: 500, color: '#6366F1',
              textDecoration: 'none',
              transition: 'color 120ms',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#4F46E5'}
            onMouseLeave={e => e.currentTarget.style.color = '#6366F1'}
          >
            Auf {getPlatformLabel(platform)} öffnen
            <ExternalLink size={11} strokeWidth={1.8} />
          </a>
        </div>

        <div style={{
          fontSize: 13, color: '#1E293B', lineHeight: 1.45,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          marginBottom: 6,
        }}>
          {source.postCaption}
        </div>

        <div style={{ display: 'flex', gap: 14, fontSize: 11.5, color: '#64748B' }}>
          {source.stats?.likes != null && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontVariantNumeric: 'tabular-nums' }}>
              <Heart size={11} strokeWidth={1.8} />
              {formatNumber(source.stats.likes)}
            </span>
          )}
          {source.stats?.comments != null && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontVariantNumeric: 'tabular-nums' }}>
              <MessageCircle size={11} strokeWidth={1.8} />
              {formatNumber(source.stats.comments)}
            </span>
          )}
          {source.stats?.shares != null && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontVariantNumeric: 'tabular-nums' }}>
              <Share2 size={11} strokeWidth={1.8} />
              {formatNumber(source.stats.shares)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
