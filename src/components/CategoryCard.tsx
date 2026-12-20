import type { Category, Language } from "../types";

type CategoryCardProps = {
  category: Category;
  language: Language;
};

export default function CategoryCard({
  category,
  language,
}: CategoryCardProps) {
  return (
    <a
      href={`/category/${category.slug}`}
      className="category-card"
    >
      <img
        src={category.image}
        alt={category.name[language]}
        className="category-image"
      />

      <div className="category-overlay">
        <div>
          <h3>{category.name[language]}</h3>
          <p>{category.description[language]}</p>
        </div>

        <span className="category-arrow">↗</span>
      </div>
    </a>
  );
}
