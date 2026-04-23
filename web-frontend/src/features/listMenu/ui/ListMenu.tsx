import { useState } from "react";
import { useLocation, useNavigate } from "react-router";

import LiElement from "./item/ItemMenu";

import type { ListElement } from "../types/ListMenu.types";

import s from "./Listmenu.module.scss"

const ListMenu = ({ items }: { items: ListElement[] }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Вычисляем индекс прямо во время рендера
  const getSelectedIndexFromUrl = () => {
    const currentPath = location.pathname;
    const lastSegment = currentPath.split('/').pop();

    if (lastSegment && lastSegment !== 'profile') {
      const index = items.findIndex(item => item.url.includes(lastSegment));
      return index !== -1 ? index : null;
    }
    return null;
  };

  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    getSelectedIndexFromUrl
  );

  const handleSelect = (index: number) => {
    const selectedValue = items[index];
    setSelectedIndex(index);
    navigate(selectedValue.url);
  };

  return (
    <ul className={s.list}>
      {items.map((item, index) => (
        <LiElement
          key={index}
          text={item.element}
          isSelected={selectedIndex === index}
          onClick={() => handleSelect(index)}
        />
      ))}
    </ul>
  );
};

export default ListMenu;