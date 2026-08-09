import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  NavDrawer,
  NavDrawerBody,
  NavDrawerHeader,
  NavItem,
  Hamburger,
  Button,
  Text,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import { SignOut24Regular } from "@fluentui/react-icons";
import { routes } from "../routes";
import { useAuth } from "../lib/AuthContext";

const useStyles = makeStyles({
  root: {
    display: "flex",
    height: "100vh",
    overflow: "hidden",
  },
  content: {
    flexGrow: 1,
    overflowY: "auto",
    padding: "24px",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  footer: {
    padding: "8px",
  },
});

export function AppLayout() {
  const styles = useStyles();
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className={styles.root}>
      <NavDrawer
        open={isOpen}
        type="inline"
        selectedValue={location.pathname}
        onNavItemSelect={(_e, data) => {
          if (typeof data.value === "string") {
            navigate(data.value);
          }
        }}
      >
        <NavDrawerHeader>
          <Hamburger onClick={() => setIsOpen(!isOpen)} />
        </NavDrawerHeader>
        <NavDrawerBody>
          {routes.map((route) => (
            <NavItem
              key={route.path}
              value={route.path}
              icon={<route.icon />}
            >
              {route.label}
            </NavItem>
          ))}
        </NavDrawerBody>
      </NavDrawer>

      <div style={{ flexGrow: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div className={styles.header}>
          {!isOpen && <Hamburger onClick={() => setIsOpen(true)} />}
          <Text weight="semibold" size={500}>
            Haushaltsbuch
          </Text>
          <Button
            appearance="subtle"
            icon={<SignOut24Regular />}
            onClick={() => void signOut()}
          >
            Abmelden
          </Button>
        </div>
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
