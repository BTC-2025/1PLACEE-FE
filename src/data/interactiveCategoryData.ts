export interface CategoryItem {
  id: string;
  name: string;
  image: string;
  href: string;
}

export interface InteractiveCategoryRow {
  id: string;
  title: string;
  viewAllHref: string;
  items: CategoryItem[];
}

export const INTERACTIVE_CATEGORY_ROWS: InteractiveCategoryRow[] = [
  {
    id: "mens-fashion",
    title: "Men's fashion",
    viewAllHref: "/products?cat=mens-fashion",
    items: [
      { id: "mf-1", name: "T-Shirts & Polos", image: "/categories/items/mf-1.png", href: "/products?cat=mens-tshirts" },
      { id: "mf-2", name: "Pants", image: "/categories/items/mf-2.png", href: "/products?cat=mens-pants" },
      { id: "mf-3", name: "Luggage", image: "/categories/items/mf-3.png", href: "/products?cat=luggage" },
      { id: "mf-4", name: "Sportswear", image: "/categories/items/mf-4.png", href: "/products?cat=mens-sportswear" },
      { id: "mf-5", name: "Footwear", image: "/categories/items/mf-5.png", href: "/products?cat=mens-footwear" },
      { id: "mf-6", name: "Accessories", image: "/categories/items/mf-6.png", href: "/products?cat=mens-accessories" },
      { id: "mf-7", name: "Jackets", image: "/categories/items/mf-7.png", href: "/products?cat=mens-jackets" },
    ],
  },
  {
    id: "womens-fashion",
    title: "Women's fashion",
    viewAllHref: "/products?cat=womens-fashion",
    items: [
      { id: "wf-1", name: "Tops", image: "/categories/items/wf-1.png", href: "/products?cat=womens-tops" },
      { id: "wf-2", name: "Dresses", image: "/categories/items/wf-2.png", href: "/products?cat=womens-dresses" },
      { id: "wf-3", name: "Sportswear", image: "/categories/items/wf-3.png", href: "/products?cat=womens-sportswear" },
      { id: "wf-4", name: "Pants", image: "/categories/items/wf-4.png", href: "/products?cat=womens-pants" },
      { id: "wf-5", name: "Sandals", image: "/categories/items/wf-5.png", href: "/products?cat=womens-sandals" },
      { id: "wf-6", name: "Footwear", image: "/categories/items/wf-6.png", href: "/products?cat=womens-footwear" },
      { id: "wf-7", name: "Handbags", image: "/categories/items/wf-7.png", href: "/products?cat=womens-handbags" },
    ],
  },
  {
    id: "beauty",
    title: "Beauty",
    viewAllHref: "/products?cat=beauty",
    items: [
      { id: "beauty-1", name: "Makeup", image: "/categories/items/beauty-1.png", href: "/products?cat=makeup" },
      { id: "beauty-2", name: "Skincare", image: "/categories/items/beauty-2.png", href: "/products?cat=skincare" },
      { id: "beauty-3", name: "Hairstyling Tools", image: "/categories/items/beauty-3.png", href: "/products?cat=hairstyling-tools" },
      { id: "beauty-4", name: "Hair Care", image: "/categories/items/beauty-4.png", href: "/products?cat=hair-care" },
      { id: "beauty-5", name: "Electronic Beauty Tools", image: "/categories/items/beauty-5.png", href: "/products?cat=electronic-beauty-tools" },
      { id: "beauty-6", name: "Men's Care", image: "/categories/items/beauty-6.png", href: "/products?cat=mens-care" },
      { id: "beauty-7", name: "Bath & Body Essentials", image: "/categories/items/beauty-7.png", href: "/products?cat=bath-body" },
    ],
  },
  {
    id: "grocery",
    title: "Grocery",
    viewAllHref: "/products?cat=grocery",
    items: [
      { id: "grocery-1", name: "Beverages", image: "/categories/items/grocery-1.png", href: "/products?cat=beverages" },
      { id: "grocery-2", name: "Laundry & Dishwashing", image: "/categories/items/grocery-2.png", href: "/products?cat=laundry-dishwashing" },
      { id: "grocery-3", name: "Pet Supplies", image: "/categories/items/grocery-3.png", href: "/products?cat=pet-supplies" },
      { id: "grocery-4", name: "Cooking Oils & Vinegars", image: "/categories/items/grocery-4.png", href: "/products?cat=cooking-oils" },
      { id: "grocery-5", name: "Rice, Pasta & Canned Food", image: "/categories/items/grocery-5.png", href: "/products?cat=rice-pasta" },
      { id: "grocery-6", name: "Cleaning Supplies", image: "/categories/items/grocery-6.png", href: "/products?cat=cleaning-supplies" },
      { id: "grocery-7", name: "Snacks & Sweets", image: "/categories/items/grocery-7.png", href: "/products?cat=snacks-sweets" },
    ],
  },
  {
    id: "stationery-office",
    title: "Stationery & office supplies",
    viewAllHref: "/products?cat=stationery-office",
    items: [
      { id: "st-1", name: "Calculators", image: "/categories/items/stationery-1.png", href: "/products?cat=calculators" },
      { id: "st-2", name: "Writing Supplies", image: "/categories/items/stationery-2.png", href: "/products?cat=writing-supplies" },
      { id: "st-3", name: "Notebooks", image: "/categories/items/stationery-3.png", href: "/products?cat=notebooks" },
      { id: "st-4", name: "Desk Accessories", image: "/categories/items/stationery-4.png", href: "/products?cat=desk-accessories" },
      { id: "st-5", name: "Presentation Boards", image: "/categories/items/stationery-5.png", href: "/products?cat=presentation-boards" },
      { id: "st-6", name: "Tapes & Fasteners", image: "/categories/items/stationery-6.png", href: "/products?cat=tapes-fasteners" },
      { id: "st-7", name: "Labels, Indexes & Stamps", image: "/categories/items/stationery-7.png", href: "/products?cat=labels-stamps" },
    ],
  },
  {
    id: "books-media",
    title: "Books & media",
    viewAllHref: "/products?cat=books-media",
    items: [
      { id: "bm-1", name: "Self-help books", image: "/categories/items/books-1.png", href: "/products?cat=self-help-books" },
      { id: "bm-2", name: "Children's books", image: "/categories/items/books-2.png", href: "/products?cat=childrens-books" },
      { id: "bm-3", name: "Fiction", image: "/categories/items/books-3.png", href: "/products?cat=fiction-books" },
      { id: "bm-4", name: "Academic books", image: "/categories/items/books-4.png", href: "/products?cat=academic-books" },
      { id: "bm-5", name: "E-readers", image: "/categories/items/books-5.png", href: "/products?cat=e-readers" },
      { id: "bm-6", name: "Studio & recording", image: "/categories/items/books-6.png", href: "/products?cat=studio-recording" },
      { id: "bm-7", name: "Guitars", image: "/categories/items/books-7.png", href: "/products?cat=guitars" },
    ],
  },
];
