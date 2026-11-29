import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { PREPARED_CULTURES } from "../../assets/PreparedCultures";
import { PATRONS } from "../../assets/Patrons";
import { PREPARED_PATRONS } from "../../assets/PreparedPatrons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Box, Typography } from "@mui/material";
import { SelectionIllustration } from "./SelectionIllustration";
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
}: {
  title: string;
  items: Illustration[];
}) {
  return (
    <Box component="section" aria-label={title}>
      <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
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
const meta = {
  title: "Charaktererstellung/Illustrationen",
  component: SelectionIllustration,
  args: { src: image17, alt: "Schwert" },
} satisfies Meta<typeof SelectionIllustration>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CompleteSeries: Story = {
  name: "Übersicht",
  render: () => (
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
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const images = within(canvasElement).getAllByRole(
      "img",
    ) as HTMLImageElement[];
    await expect(images).toHaveLength(54);
    await waitFor(() => {
      for (const image of images) {
        expect(image.complete).toBe(true);
        expect(image.naturalWidth).toBe(768);
        expect(image.naturalHeight).toBe(512);
      }
    });
  },
};
export const Cultures: Story = {
  name: "Kulturen",
  render: () => <IllustrationGallery title="Kulturen" items={cultures} />,
};
export const Callings: Story = {
  name: "Berufungen",
  render: () => <IllustrationGallery title="Berufungen" items={callings} />,
};
export const Equipment: Story = {
  name: "Ausrüstung",
  render: () => <IllustrationGallery title="Ausrüstung" items={equipment} />,
};
export const Patrons: Story = {
  name: "Gönner",
  render: () => <IllustrationGallery title="Gönner" items={patrons} />,
};
export const MissingImage: Story = {
  name: "Bild fehlt – Saurons Auge",
  args: { src: "", alt: "Waffenlos" },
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
  args: { src: "data:image/png;base64,invalid", alt: "Schwert" },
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
export const Narrow: Story = {
  name: "Schmale Darstellung",
  render: (args) => (
    <Box sx={{ width: 240, maxWidth: "100%" }}>
      <SelectionIllustration {...args} />
    </Box>
  ),
};
