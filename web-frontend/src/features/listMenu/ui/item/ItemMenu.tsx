import useCssClass from "shared/hooks/useCssClass";
import s from "./ItemMenu.module.scss"



interface LiElementProps {
  text: string;
  isSelected: boolean;
  onClick: () => void;
}

const LiElement: React.FC<LiElementProps> = ({ text, isSelected, onClick }) => {
  const liClasses = useCssClass([
    s.item,
    isSelected ? s[`item--active`] : "",
  ]);

  return (
    <li onClick={onClick}
      className={liClasses}>
      {text}
    </li>
  );
};

export default LiElement
