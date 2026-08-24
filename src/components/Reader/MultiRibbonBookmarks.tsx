import React from 'react';
import { Bookmark, RibbonColor } from '../../types/book';

interface Props {
  currentPage: number;
  bookmarks: Bookmark[];
  onToggleRibbon: (color: RibbonColor) => void;
  onJumpToPage: (page: number) => void;
}

interface RibbonDef {
  color: RibbonColor;
  label: string;
  gradient: string;
  tipBg: string;
  beadColor: string;
  offsetClass: string;
}

const RIBBONS: RibbonDef[] = [
  {
    color: 'crimson',
    label: 'Primary Marker (Crimson)',
    gradient: 'from-[#8B1417] via-[#C92A2A] to-[#8B1417]',
    tipBg: '#8B1417',
    beadColor: '#E5A93C',
    offsetClass: 'right-12 sm:right-16',
  },
  {
    color: 'navy',
    label: 'Reference Marker (Royal Navy)',
    gradient: 'from-[#1A365D] via-[#2B6CB0] to-[#1A365D]',
    tipBg: '#1A365D',
    beadColor: '#ECC94B',
    offsetClass: 'right-20 sm:right-26',
  },
  {
    color: 'emerald',
    label: 'Notes Marker (Forest Emerald)',
    gradient: 'from-[#1C4532] via-[#2F855A] to-[#1C4532]',
    tipBg: '#1C4532',
    beadColor: '#F6E05E',
    offsetClass: 'right-28 sm:right-36',
  },
];

export const MultiRibbonBookmarks: React.FC<Props> = ({
  currentPage,
  bookmarks = [],
  onToggleRibbon,
  onJumpToPage,
}) => {
  return (
    <div className="absolute top-0 right-0 left-0 h-0 pointer-events-none z-30 select-none">
      {RIBBONS.map(ribbon => {
        // Check if there is a bookmark of this ribbon color
        const bookmark = bookmarks.find(b => b.ribbonColor === ribbon.color);
        const isCurrentPage = bookmark?.pageNumber === currentPage;

        return (
          <div
            key={ribbon.color}
            onClick={e => {
              e.stopPropagation();
              if (bookmark && !isCurrentPage) {
                onJumpToPage(bookmark.pageNumber);
              } else {
                onToggleRibbon(ribbon.color);
              }
            }}
            title={
              bookmark
                ? `${ribbon.label}: Set at Page ${bookmark.pageNumber} (${isCurrentPage ? 'Click to remove' : 'Click to jump'})`
                : `Drop ${ribbon.label} at Page ${currentPage}`
            }
            className={`absolute top-0 ${ribbon.offsetClass} pointer-events-auto cursor-pointer transition-all duration-300 transform-gpu hover:scale-105 active:scale-95 group`}
            style={{
              height: bookmark ? (isCurrentPage ? '110px' : '90px') : '36px',
              width: '20px',
            }}
          >
            {/* Satin Ribbon Body */}
            <div
              className={`w-full h-full bg-gradient-to-b ${ribbon.gradient} shadow-lg shadow-black/25 relative flex flex-col justify-end items-center pb-1 rounded-t-xs transition-all duration-300 ${
                bookmark ? 'opacity-100 ring-1 ring-white/20' : 'opacity-40 hover:opacity-85'
              }`}
            >
              {/* Embossed silk texture sheen line */}
              <div className="absolute inset-y-0 left-1.5 w-[2px] bg-white/20 blur-[0.5px]" />

              {/* Gold hanging bead ornament */}
              <div
                className="w-2 h-2 rounded-full shadow-xs mb-1 transition-transform group-hover:scale-125"
                style={{ backgroundColor: ribbon.beadColor }}
              />

              {/* Physical Chevron swallow-tail cut edge */}
              <div
                className="absolute -bottom-2.5 left-0 right-0 h-2.5 [clip-path:polygon(0_0,100%_0,50%_100%)]"
                style={{ backgroundColor: ribbon.tipBg }}
              />

              {/* Page Number Tooltip Tag on ribbon */}
              {bookmark && (
                <span className="absolute -bottom-7 bg-black/80 text-white text-[9px] font-mono px-1.5 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  p. {bookmark.pageNumber}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
