export interface MenuItemModel {
  label: string;
  route?: string;
  icon?: {
    class: string;
    color?: string;
  };
  sub_items?: MenuItemModel[];
  badge?: () => number;
}
