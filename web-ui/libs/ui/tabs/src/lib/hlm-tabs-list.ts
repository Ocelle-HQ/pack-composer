import { Directive, input } from '@angular/core';
import { BrnTabsList } from '@spartan-ng/brain/tabs';
import { classes } from '@spartan-ng/helm/utils';
import { type VariantProps, cva } from 'class-variance-authority';

export const listVariants = cva(
  'rounded-lg p-[3px] group-data-horizontal/tabs:h-8 data-[variant=line]:rounded-none group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col',
  {
    variants: {
      variant: {
        default: 'bg-muted',
        line: 'gap-1 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);
type ListVariants = VariantProps<typeof listVariants>;

@Directive({
  selector: '[hlmTabsList],hlm-tabs-list',
  hostDirectives: [BrnTabsList],
  host: {
    'data-slot': 'tabs-list',
    '[attr.data-variant]': 'variant()',
  },
})
export class HlmTabsList {
  public readonly variant = input<ListVariants['variant']>('default');

  constructor() {
    // Tabs that do not fit wrap, and so does the text of one that is too wide alone. Not in listVariants: the
    // paginated list uses that and must scroll. A share of an automatic height is nothing, so the row sets the
    // least height of a tab: 2rem less 6px of padding and 1px, as hlm-tabs-trigger has it. Its own padding is a
    // little less, so that one line of text still fits that height.
    classes(() => [
      listVariants({ variant: this.variant() }),
      'group-data-horizontal/tabs:h-auto group-data-horizontal/tabs:min-h-8 group-data-horizontal/tabs:flex-wrap group-data-horizontal/tabs:*:h-auto group-data-horizontal/tabs:*:min-h-[calc(--spacing(8)-7px)] group-data-horizontal/tabs:*:min-w-fit group-data-horizontal/tabs:*:py-[1.5px] group-data-horizontal/tabs:*:whitespace-normal',
    ]);
  }
}
