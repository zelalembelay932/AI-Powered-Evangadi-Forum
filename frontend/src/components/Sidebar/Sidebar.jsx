import { NavLink } from "react-router-dom";
import { BookOpen, LayoutGrid, MessageSquare, PenSquare } from "lucide-react";
import styles from "./Sidebar.module.css";

const links = [
  { to: "/dashboard", label: "Home", icon: LayoutGrid },
  { to: "/my-questions", label: "Your Topics", icon: MessageSquare },
  { to: "/rag-documents", label: "Knowledge Base", icon: BookOpen },
];

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <NavLink className={styles.brand} to="/dashboard" aria-label="Evangadi Forum home">
        <span className={styles.brand__mark} aria-hidden="true"><MessageSquare size={19} /></span>
        <span>Evangadi Forum<small>Learn together. Ask with context.</small></span>
      </NavLink>
      <nav className={styles.navigation} aria-label="Main navigation">
        {links.map(link => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/dashboard"}
              className={({ isActive }) => `${styles.navigation__link} ${isActive ? styles["navigation__link--active"] : ""}`}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
