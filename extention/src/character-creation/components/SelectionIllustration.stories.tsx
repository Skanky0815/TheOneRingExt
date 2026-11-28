import { PREPARED_CALLINGS } from "../../assets/PreparedCallings";
import { PREPARED_CULTURES } from "../../assets/PreparedCultures";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Box, Typography } from "@mui/material";
import { SelectionIllustration } from "./SelectionIllustration";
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
const illustrations = [
  ...PREPARED_CALLINGS.map((calling) => ({
    name: calling.name,
    src: calling.image,
  })),
  ...PREPARED_CULTURES.map((culture) => ({
    name: culture.name,
    src: culture.image,
  })),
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
  { name: "Waldläufer des Nordens", src: image23 },
  { name: "Bardinger", src: image24 },
  { name: "Befehlshaber", src: image25 },
  { name: "Bote", src: image26 },
];
const meta = {
  title: "Charaktererstellung/Illustrationen",
  component: SelectionIllustration,
  args: { src: image17, alt: "Schwert" },
} satisfies Meta<typeof SelectionIllustration>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CompleteSeries: Story = {
  render: () => (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))",
        gap: 2,
      }}
    >
      {illustrations.map((item) => (
        <Box key={item.name}>
          <img
            src={item.src}
            alt={item.name}
            style={{
              display: "block",
              width: "100%",
              aspectRatio: "3 / 2",
              objectFit: "contain",
            }}
          />
          <Typography>{item.name}</Typography>
        </Box>
      ))}
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const images = within(canvasElement).getAllByRole(
      "img",
    ) as HTMLImageElement[];
    await expect(images).toHaveLength(41);
    await waitFor(() => {
      for (const image of images) {
        expect(image.complete).toBe(true);
        expect(image.naturalWidth).toBe(768);
        expect(image.naturalHeight).toBe(512);
      }
    });
  },
};
export const MissingImage: Story = {
  args: { src: "", alt: "Waffenlos" },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("img", {
        name: "Waffenlos: Bild nicht verfügbar",
      }),
    ).toBeVisible();
  },
};
export const BrokenImage: Story = {
  args: { src: "data:image/png;base64,invalid", alt: "Schwert" },
  play: async ({ canvasElement }) => {
    await expect(
      await within(canvasElement).findByRole("img", {
        name: "Schwert: Bild nicht verfügbar",
      }),
    ).toBeVisible();
  },
};
export const Narrow: Story = {
  render: (args) => (
    <Box sx={{ width: 240, maxWidth: "100%" }}>
      <SelectionIllustration {...args} />
    </Box>
  ),
};
