import * as React from "react"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"
import { Circle } from "lucide-react"

import { cn } from "@/lib/utils"

const RadioGroup = React.forwardRef(({ className, ...props }, ref) => {
  return (<RadioGroupPrimitive.Root className={cn("grid gap-2", className)} {...props} ref={ref} />);
})
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName

const RadioGroupItem = React.forwardRef(({ className, ...props }, ref) => {
  return (
    (<RadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        "shrink-0 rounded-full shadow-none focus:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 flex items-center justify-center",
        className
      )}
      style={{ width: 15, height: 15, minWidth: 15, border: '1.5px solid #D1D5DB', borderColor: undefined }}
      data-radio-item=""
      {...props}>
      <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#645CFF', display: 'block' }} />
      </RadioGroupPrimitive.Indicator>
      <style>{`[data-radio-item][data-state=checked] { border-color: #645CFF !important; }`}</style>
    </RadioGroupPrimitive.Item>)
  );
})
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName

export { RadioGroup, RadioGroupItem }