import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Inbox,
  SendHorizontal,
  Trash2,
  AlertCircle,
  FileText,
  Star,
  Archive
} from 'lucide-react';

const CategoriesSection = ({ 
  activeFilter,
  onCategoryClick,
  systemUnreadCounts = {}
}) => {
  const systemFolders = useMemo(() => {
    const systemFolderConfig = [
      { label: 'Posteingang', icon: Inbox, folderType: 'inbox' },
      { label: 'Versendet', icon: SendHorizontal, folderType: 'sent' },
      { label: 'Entwürfe', icon: FileText, folderType: 'drafts' },
      { label: 'Papierkorb', icon: Trash2, folderType: 'trash' },
      { label: 'Spam', icon: AlertCircle, folderType: 'spam' },
      { label: 'Favoriten', icon: Star, folderType: 'starred' },
      { label: 'Archiv', icon: Archive, folderType: 'archive' }
    ];

    return systemFolderConfig.map(folder => {
      const isActive = activeFilter === folder.folderType;
      const count = systemUnreadCounts[folder.folderType] || 0;

      return {
        ...folder,
        isActive,
        count,
        color: isActive ? '#424242' : '#8f8f8f'
      };
    });
  }, [activeFilter]);

  return (
    <div className="px-2 py-2 space-y-1">
      {systemFolders.map((folder, index) => {
        const IconComponent = folder.icon;
        return (
          <motion.button
            key={folder.folderType}
            onClick={() => onCategoryClick?.(folder.folderType)}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-all duration-200 ${
              folder.isActive
                ? 'bg-slate-100 text-slate-900 shadow-sm'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <IconComponent
              size={16}
              className="flex-shrink-0"
              style={{ color: folder.color }}
            />
            <span className="flex-1 text-left">{folder.label}</span>
            {folder.count > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-2 bg-slate-200 text-slate-700 text-xs font-semibold rounded-full">
                {folder.count}
              </span>
            )}
            </motion.button>
        );
      })}
    </div>
  );
};

export default CategoriesSection;