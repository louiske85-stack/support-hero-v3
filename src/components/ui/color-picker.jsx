import {
  hexToHsva,
  hslaToHsva,
  hsvaToHex,
  hsvaToHsla,
  hsvaToHslString,
  hsvaToRgba,
  rgbaToHsva,
} from '@uiw/color-convert';
import Hue from '@uiw/react-color-hue';
import Saturation from '@uiw/react-color-saturation';
import { ChevronDownIcon } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

function getColorAsHsva(color) {
  if (typeof color === 'string') return hexToHsva(color);
  if (color && 'h' in color && 's' in color && 'v' in color) return color;
  if (color && 'r' in color) return rgbaToHsva(color);
  if (color && 'h' in color) return hslaToHsva(color);
  return { h: 0, s: 0, v: 0, a: 1 };
}

function ColorPicker({
  value,
  children,
  type = 'hex',
  swatches = [],
  hideDefaultSwatches,
  onValueChange,
  className,
  align = 'start',
  ...props
}) {
  const [colorType, setColorType] = React.useState(type);
  const [colorHsv, setColorHsv] = React.useState(value ? getColorAsHsva(value) : { h: 0, s: 0, v: 0, a: 1 });

  // Externen Wert übernehmen, wenn er sich ändert
  React.useEffect(() => {
    if (value !== undefined) {
      const next = getColorAsHsva(value);
      setColorHsv(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeof value === 'string' ? value : JSON.stringify(value)]);

  const emit = (color) => {
    onValueChange?.({
      hex: hsvaToHex(color),
      hsl: hsvaToHsla(color),
      rgb: hsvaToRgba(color),
    });
  };

  const handleValueChange = (color) => {
    const next = { ...colorHsv, ...color };
    setColorHsv(next);
    emit(next);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className={cn('w-[320px] p-0 rounded-xl border-slate-200 shadow-lg', className)}
        align={align}
        sideOffset={8}
        style={{ '--selected-color': hsvaToHslString(colorHsv) }}
        {...props}
      >
        <div className="space-y-3 p-3">
          <Saturation
            hsva={colorHsv}
            onChange={handleValueChange}
            style={{ width: '100%', height: 'auto', aspectRatio: '16/9', borderRadius: 8 }}
            className="border border-slate-200"
          />
          <Hue
            hue={colorHsv.h}
            onChange={(newHue) => handleValueChange({ ...colorHsv, ...newHue })}
            className="[&>div:first-child]:overflow-hidden [&>div:first-child]:!rounded-full"
            style={{
              width: '100%',
              height: '0.75rem',
              borderRadius: 999,
            }}
          />

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-9 px-2.5 text-xs font-semibold uppercase tracking-wide shrink-0 justify-between gap-1">
                  {colorType}
                  <ChevronDownIcon className="opacity-60" size={12} strokeWidth={2} aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuCheckboxItem checked={colorType === 'hex'} onCheckedChange={() => setColorType('hex')}>HEX</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={colorType === 'hsl'} onCheckedChange={() => setColorType('hsl')}>HSL</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={colorType === 'rgb'} onCheckedChange={() => setColorType('rgb')}>RGB</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex grow min-w-0">
              {colorType === 'hex' && (
                <Input
                  className="h-9 font-mono text-[13px] tracking-wide uppercase"
                  value={hsvaToHex(colorHsv).toUpperCase()}
                  onChange={(e) => {
                    const v = e.target.value.trim();
                    if (/^#?[0-9A-Fa-f]{6}$/.test(v)) {
                      const next = hexToHsva(v.startsWith('#') ? v : `#${v}`);
                      setColorHsv(next);
                      emit(next);
                    }
                  }}
                  maxLength={7}
                />
              )}
              {colorType === 'hsl' && (
                <ObjectColorInput
                  value={hsvaToHsla(colorHsv)}
                  label="hsl"
                  onValueChange={(v) => {
                    const next = hslaToHsva(v);
                    setColorHsv(next);
                    emit(next);
                  }}
                />
              )}
              {colorType === 'rgb' && (
                <ObjectColorInput
                  value={hsvaToRgba(colorHsv)}
                  label="rgb"
                  onValueChange={(v) => {
                    const next = rgbaToHsva(v);
                    setColorHsv(next);
                    emit(next);
                  }}
                />
              )}
            </div>
          </div>

          {(!hideDefaultSwatches || swatches.length > 0) && <Separator className="bg-slate-100" />}
          {!hideDefaultSwatches && (
            <div className="flex flex-wrap justify-start gap-1.5">
              {['#6366F1', '#3B82F6', '#14B8A6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#475569', '#0F172A', ...swatches].map((color) => {
                const isActive = hsvaToHex(colorHsv).toUpperCase() === color.toUpperCase();
                return (
                  <button
                    type="button"
                    key={`${color}-swatch`}
                    onClick={() => {
                      const next = hexToHsva(color);
                      setColorHsv(next);
                      emit(next);
                    }}
                    aria-label={`Farbe auf ${color} setzen`}
                    title={color}
                    className="w-6 h-6 cursor-pointer rounded-md transition-all hover:scale-110"
                    style={{
                      backgroundColor: color,
                      boxShadow: isActive
                        ? 'inset 0 0 0 2px #FFFFFF, 0 0 0 2px #0F172A'
                        : 'inset 0 0 0 1px rgba(15,23,42,0.08)',
                    }}
                  />
                );
              })}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function ObjectColorInput({ value, label, onValueChange }) {
  const handleChange = (v) => onValueChange?.({ ...value, ...v });
  const fields = label === 'hsl' ? ['h', 's', 'l'] : ['r', 'g', 'b'];
  return (
    <div className="-mt-px flex w-full">
      {fields.map((f, i) => (
        <div key={f} className={`relative min-w-0 flex-1 focus-within:z-10 ${i > 0 ? '-ms-px' : ''}`}>
          <Input
            className={cn(
              'h-9 px-2 text-center font-mono text-[12px] shadow-none',
              i === 0 && 'rounded-e-none',
              i === fields.length - 1 && 'rounded-s-none',
              i > 0 && i < fields.length - 1 && 'rounded-none',
            )}
            value={label === 'hsl'
              ? (f === 'h' ? value.h.toFixed(0) : f === 's' ? value.s.toFixed(0) : value.l.toFixed(0))
              : value[f]}
            onChange={(e) => handleChange({ [f]: Number(e.target.value) || 0 })}
          />
        </div>
      ))}
    </div>
  );
}

export { ColorPicker };
