import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { PREPARED_CULTURES } from "../../assets/PreparedCultures";
import { PATRONS } from "../../assets/Patrons";
import { PREPARED_PATRONS } from "../../assets/PreparedPatrons";
import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Box, Typography } from "@mui/material";
import { SelectionIllustration } from "./SelectionIllustration";
import {
  PORTRAIT_CULTURES,
  PORTRAIT_CALLINGS,
  PORTRAIT_LIBRARY,
} from "../../portraits/library";
import eyeImage from "../../assets/img/dice/eye.svg";
import image0 from "../../assets/img/illustrations/Buckler.webp";
import image1 from "../../assets/img/illustrations/Shield.webp";
import image2 from "../../assets/img/illustrations/GreatShield.webp";
import image3 from "../../assets/img/illustrations/CoatOfMail.webp";
import image4 from "../../assets/img/illustrations/MailShirt.webp";
import image5 from "../../assets/img/illustrations/LeatherCorslet.webp";
import image6 from "../../assets/img/illustrations/LeatherShirt.webp";
import image7 from "../../assets/img/illustrations/Bow.webp";
import image8 from "../../assets/img/illustrations/GreatBow.webp";
import image9 from "../../assets/img/illustrations/Axe.webp";
import image10 from "../../assets/img/illustrations/GreatAxe.webp";
import image11 from "../../assets/img/illustrations/LongHaftedAxe.webp";
import image12 from "../../assets/img/illustrations/Mattock.webp";
import image13 from "../../assets/img/illustrations/Dagger.webp";
import image14 from "../../assets/img/illustrations/Cudgel.webp";
import image15 from "../../assets/img/illustrations/Club.webp";
import image16 from "../../assets/img/illustrations/ShortSword.webp";
import image17 from "../../assets/img/illustrations/Sword.webp";
import image18 from "../../assets/img/illustrations/LongSword.webp";
import image19 from "../../assets/img/illustrations/ShortSpear.webp";
import image20 from "../../assets/img/illustrations/Spear.webp";
import image21 from "../../assets/img/illustrations/GreatSpear.webp";
import image22 from "../../assets/img/illustrations/Helm.webp";
import image23 from "../../assets/img/illustrations/rangers-of-the-north.webp";
import image24 from "../../assets/img/illustrations/bardings.webp";
import image25 from "../../assets/img/illustrations/captain.webp";
import image26 from "../../assets/img/illustrations/messenger.webp";
type Illustration = { name: string; src?: string };
const byName = (a: Illustration, b: Illustration) =>
  a.name.localeCompare(b.name, "de");
const cultures: Illustration[] = [
  { name: "Bardinger", src: image24 },
  ...PREPARED_CULTURES.map((culture) => ({
    name: culture.name,
    src: culture.image,
  })),
  { name: "Waldläufer des Nordens", src: image23 },
].sort(byName);
const callings: Illustration[] = [
  { name: "Befehlshaber", src: image25 },
  { name: "Bote", src: image26 },
  ...PREPARED_CALLINGS.map((calling) => ({
    name: calling.name,
    src: calling.image,
  })),
].sort(byName);
const equipment: Illustration[] = [
  { name: "Faustschild", src: image0 },
  { name: "Schild", src: image1 },
  { name: "Großschild", src: image2 },
  { name: "Kettenrüstung", src: image3 },
  { name: "Kettenhemd", src: image4 },
  { name: "Lederrüstung", src: image5 },
  { name: "Lederwams", src: image6 },
  { name: "Bogen", src: image7 },
  { name: "Großbogen", src: image8 },
  { name: "Axt", src: image9 },
  { name: "Zweihandaxt", src: image10 },
  { name: "Langaxt", src: image11 },
  { name: "Zweihandhacke", src: image12 },
  { name: "Dolch", src: image13 },
  { name: "Knüppel", src: image14 },
  { name: "Keule", src: image15 },
  { name: "Kurzschwert", src: image16 },
  { name: "Schwert", src: image17 },
  { name: "Langschwert", src: image18 },
  { name: "Kurzspeer", src: image19 },
  { name: "Speer", src: image20 },
  { name: "Langspeer", src: image21 },
  { name: "Helm", src: image22 },
].sort(byName);
const patrons: Illustration[] = [...PATRONS, ...PREPARED_PATRONS]
  .map((patron) => ({ name: patron.name, src: patron.image ?? undefined }))
  .sort(byName);
const groups = [
  { title: "Kulturen", items: cultures },
  { title: "Berufungen", items: callings },
  { title: "Ausrüstung", items: equipment },
  { title: "Gönner", items: patrons },
];
function IllustrationGallery({
  title,
  items,
  aspectRatio,
  heading = "h2",
}: {
  title: string;
  items: Illustration[];
  aspectRatio?: string;
  heading?: "h2" | "h3";
}) {
  return (
    <Box component="section" aria-label={title}>
      <Typography component={heading} variant="h5" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: 3,
        }}
      >
        {items.map((item) => (
          <Box component="figure" key={item.name} sx={{ m: 0 }}>
            <SelectionIllustration
              src={item.src}
              alt={item.name}
              loading="eager"
              aspectRatio={aspectRatio}
            />
            <Typography component="figcaption" sx={{ mt: 1 }}>
              {item.name}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
function PortraitGallery() {
  return (
    <Box
      component="section"
      aria-label="Porträts"
      sx={{ display: "grid", gap: 4 }}
    >
      <Typography component="h2" variant="h5">
        Porträts
      </Typography>
      {PORTRAIT_CULTURES.map((culture) => (
        <IllustrationGallery
          key={culture}
          title={culture}
          heading="h3"
          aspectRatio="1 / 1"
          items={PORTRAIT_LIBRARY.filter(
            (portrait) => portrait.culture === culture,
          )
            .sort(
              (a, b) =>
                a.calling.localeCompare(b.calling, "de") ||
                a.gender.localeCompare(b.gender, "de"),
            )
            .map((portrait) => ({
              name: `${portrait.calling} · ${portrait.gender}`,
              src: portrait.image,
            }))}
        />
      ))}
    </Box>
  );
}
function Illustrations({
  category,
  selection,
  culture,
  calling,
  gender,
  ...image
}: ComponentProps<typeof SelectionIllustration> & {
  category: string;
  selection: string;
  culture: string;
  calling: string;
  gender: string;
}) {
  if (category === "Einzelbild") return <SelectionIllustration {...image} />;
  if (category !== "Übersicht") {
    const portrait =
      category === "Porträts"
        ? PORTRAIT_LIBRARY.find(
            (item) =>
              item.culture === culture &&
              item.calling === calling &&
              item.gender === gender,
          )
        : undefined;
    const items = groups.find((group) => group.title === category)?.items;
    const item = items?.find((item) => item.name === selection) ?? items?.[0];
    const name = portrait
      ? `${portrait.culture} · ${portrait.calling} · ${portrait.gender}`
      : (item?.name ?? "Porträt");
    return (
      <Box component="figure" sx={{ m: 0, maxWidth: 768 }}>
        <SelectionIllustration
          src={portrait?.image ?? item?.src}
          alt={name}
          loading="eager"
          aspectRatio={category === "Porträts" ? "1 / 1" : "3 / 2"}
        />
        <Typography component="figcaption" sx={{ mt: 1 }}>
          {name}
        </Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ display: "grid", gap: 5 }}>
      <Typography component="h1" variant="h4">
        Illustrationen
      </Typography>
      {groups.map((group) => (
        <IllustrationGallery
          key={group.title}
          title={group.title}
          items={group.items}
        />
      ))}
      <PortraitGallery />
    </Box>
  );
}
const meta = {
  title: "Charaktererstellung/Illustrationen",
  id: "charaktererstellung-illustrationen",
  component: Illustrations,
  args: {
    category: "Übersicht",
    selection: "",
    culture: PORTRAIT_CULTURES[0],
    calling: PORTRAIT_CALLINGS[0],
    gender: "männlich",
    src: image17,
    alt: "Schwert",
    fit: "contain",
    loading: "eager",
    aspectRatio: "3 / 2",
  },
  argTypes: {
    category: { control: false, table: { disable: true } },
    selection: { control: false, table: { disable: true } },
    culture: {
      control: "select",
      options: PORTRAIT_CULTURES,
      if: { arg: "category", eq: "Porträts" },
    },
    calling: {
      control: "select",
      options: PORTRAIT_CALLINGS,
      if: { arg: "category", eq: "Porträts" },
    },
    gender: {
      control: "inline-radio",
      options: ["männlich", "weiblich"],
      if: { arg: "category", eq: "Porträts" },
    },
    src: { control: "text", if: { arg: "category", eq: "Einzelbild" } },
    alt: { control: "text", if: { arg: "category", eq: "Einzelbild" } },
    fit: {
      control: "inline-radio",
      options: ["contain", "cover"],
      if: { arg: "category", eq: "Einzelbild" },
    },
    loading: {
      control: "select",
      options: ["eager", "lazy"],
      if: { arg: "category", eq: "Einzelbild" },
    },
    aspectRatio: { control: "text", if: { arg: "category", eq: "Einzelbild" } },
  },
} satisfies Meta<typeof Illustrations>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CompleteSeries: Story = {
  name: "Sammlung",
  play: async ({ canvasElement }) => {
    const images = within(canvasElement).getAllByRole(
      "img",
    ) as HTMLImageElement[];
    await expect(images).toHaveLength(198);
    const portraits = within(
      within(canvasElement).getByRole("region", { name: "Porträts" }),
    ).getAllByRole("img");
    await expect(portraits).toHaveLength(144);
    await waitFor(() => {
      for (const image of images) {
        expect(image.complete).toBe(true);
        expect(image.naturalWidth).toBe(portraits.includes(image) ? 512 : 768);
        expect(image.naturalHeight).toBe(512);
      }
    });
  },
};
const categoryStory = (category: string, items: Illustration[]): Story => ({
  name: category,
  args: { category, selection: items[0].name },
  argTypes: {
    selection: {
      control: "select",
      options: items.map((item) => item.name),
      table: { disable: false },
      description: "Illustration auswählen.",
    },
  },
});
export const Cultures: Story = {
  ...categoryStory("Kulturen", cultures),
  name: "Kulturen",
};
export const Callings: Story = {
  ...categoryStory("Berufungen", callings),
  name: "Berufungen",
};
export const Equipment: Story = {
  ...categoryStory("Ausrüstung", equipment),
  name: "Ausrüstung",
};
export const Patrons: Story = {
  ...categoryStory("Gönner", patrons),
  name: "Gönner",
};
export const Portraits: Story = {
  name: "Porträts",
  args: { category: "Porträts" },
};
export const MissingImage: Story = {
  name: "Bild fehlt – Saurons Auge",
  args: { category: "Einzelbild", src: "", alt: "Waffenlos" },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", {
        name: "Waffenlos: Bild nicht verfügbar",
      }),
    ).toBeVisible();
    const eye = within(canvasElement).getByAltText("") as HTMLImageElement;
    await expect(eye).toHaveAttribute("src", eyeImage);
    await waitFor(() => {
      expect(eye.complete).toBe(true);
      expect(eye.naturalWidth).toBeGreaterThan(0);
    });
  },
};
export const BrokenImage: Story = {
  name: "Ladefehler – Saurons Auge",
  args: {
    category: "Einzelbild",
    src: "data:image/png;base64,invalid",
    alt: "Schwert",
  },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("img", {
        name: "Schwert: Bild nicht verfügbar",
      }),
    ).toBeVisible();
    const eye = within(canvasElement).getByAltText("") as HTMLImageElement;
    await expect(eye).toHaveAttribute("src", eyeImage);
    await waitFor(() => {
      expect(eye.complete).toBe(true);
      expect(eye.naturalWidth).toBeGreaterThan(0);
    });
  },
};
