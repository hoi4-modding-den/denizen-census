"use client";

import { useState } from "react";
import {
  Collapse,
  IconButton,
  Link,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

export type TableOfContentsItem = {
  id: string;
  label: string;
  children?: TableOfContentsItem[];
};

function jumpTo(id: string) {
    const target = document.getElementById(id);

    if (!target) return;

    window.history.replaceState(null, "", `#${id}`);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target?.scrollIntoView({
        behavior: 'auto',
        block: 'start',
      });
    } else {
      target?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
}

export default function TableOfContents({
  title = "Table of Contents",
  items,
  defaultExpanded = true,
}: {
  title?: string;
  items: TableOfContentsItem[];
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [expandedGroups, setExpandedGroups] = useState<
    Set<string>
  >(new Set());

  function toggleGroup(id: string) {
    setExpandedGroups((current) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  function renderItem(
    item: TableOfContentsItem,
    depth = 0,
  ) {
    const hasChildren =
      item.children !== undefined &&
      item.children.length > 0;

    const groupExpanded =
      expandedGroups.has(item.id);

    return (
      <ListItem
        key={item.id}
        disableGutters
        disablePadding
        sx={{
          display: "block",
          pl: depth * 2,
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: "center" }}
          spacing={0.5}
        >
          <ListItemButton
            onClick={() => jumpTo(item.id)}
            component={Link}
            href={`#${item.id}`}
            underline="none"
            sx={{
              flex: 1,
              borderRadius: 1,
              py: 0.75,
            }}
          >
            <ListItemText
              primary={item.label}
              slotProps={{
                primary: {
                  variant: "body2",
                },
              }}
            />
          </ListItemButton>

          {hasChildren && (
            <IconButton
              size="small"
              onClick={() => toggleGroup(item.id)}
              aria-expanded={groupExpanded}
              aria-label={
                groupExpanded
                  ? `Collapse ${item.label}`
                  : `Expand ${item.label}`
              }
            >
              {groupExpanded ? (
                <ExpandLessIcon />
              ) : (
                <ExpandMoreIcon />
              )}
            </IconButton>
          )}
        </Stack>

        {hasChildren && (
          <Collapse in={groupExpanded}>
            <List disablePadding>
              {item.children!.map((child) =>
                renderItem(child, depth + 1),
              )}
            </List>
          </Collapse>
        )}
      </ListItem>
    );
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        position: "sticky",
        top: 92,
        maxHeight:
          "calc(100vh - 112px)",
        overflowY: "auto",
      }}
    >
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <Typography
          variant="subtitle2"
          sx={{ fontWeight: 700 }}
        >
          {title}
        </Typography>

        <IconButton
          size="small"
          onClick={() =>
            setExpanded((value) => !value)
          }
          aria-expanded={expanded}
          aria-label={
            expanded
              ? "Collapse table of contents"
              : "Expand table of contents"
          }
        >
          {expanded ? (
            <ExpandLessIcon />
          ) : (
            <ExpandMoreIcon />
          )}
        </IconButton>
      </Stack>

      <Collapse in={expanded}>
        <List disablePadding sx={{ mt: 1 }}>
          {items.map((item) =>
            renderItem(item),
          )}
        </List>
      </Collapse>
    </Paper>
  );
}