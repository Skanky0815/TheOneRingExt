import type { DistinctiveFeature } from "./DistinctiveFeatures.ts";

type ShadowPath = {
  name: string;
  description: string;
};

export type Calling = {
  name: string;
  description: string;
  favoriteSkills: {
    limit: number;
    skills: string[];
  };
  distinctiveFeature: DistinctiveFeature;
  shadowPath: ShadowPath;
};

const captain: Calling = {
  name: "Befehlshaber",
  description:
    "Wenn die Welt am Rande der Vernichtung steht, so ist es die Pflicht aller, die würdig sind, sich zu erheben und voranzuschreiten, welche Gefahren auch immer auf sie lauern mögen. Du hast dich entschieden, deine Urteilskraft in den Dienst anderer zu stellen und sie in dieser dunklen Stunde anzuführen. Du willst allerdings nicht, das sie deinen Befehlen aus Angst oder Gehorsam folgen - du möchtet, dass sie dir folgen, weil sie dir vertrauen.",
  favoriteSkills: {
    limit: 2,
    skills: ["Ermutigen", "Kriegskunst", "Überreden"],
  },
  distinctiveFeature: {
    name: "Führung",
    description:
      "Du verfügst über die Fähigkeiten, andere bei ihren Taten anzuleiten. Unter Druck wenden sich andere Leute ganz selbstverständlich dir zu.",
  },
  shadowPath: {
    name: "Versuchung der Macht",
    description:
      "Wenn Einzelne eine Machtstellung erhalten - sei es durch Rang, Abstammung oder Wuchs -, könnten sie ihre Selbstherrlichkeit mit dem übergeordneten Wohl der Leute verwechseln, die sie anleiten oder beschützen sollten. Macht ist der Inbegriff der Versuchung und macht es dem Schatten leicht, die Herzen derjenigen zu gewinnen, die danach streben.",
  },
};

const messanger: Calling = {
  name: "Bote",
  description:
    "Die Weisen sind überzeugt, dass böse Zeiten bevorstehen, und um die Hoffnung zu bewahren, müssen alle, die gegen den Feind kämpfen, dies gemeinsam tun. Allerdings sind die Freien Völker durch viele Meilen und Jahrhunderte der Abgeschiedenheit getrennt, und Entfremdung führt zu Misstrauen. Du hast beschlossen, dass es deine Pflicht ist, in ferne Länder zu reisen, Nachrichten zu verbreiten und die Leute vor der drohenden Gefahr zu warnen.",
  favoriteSkills: {
    limit: 2,
    skills: ["Auftreten", "Musizieren", "Reisen"],
  },
  distinctiveFeature: {
    name: "Volkskunde",
    description:
      "Du besitzt einiges an Wissen über viele althergebrachte Sitten, Vorstellungen und Geschichten der unterschiedlichen Gemeinschaften, aus denen sich die Freien Völker zusammensetzen. Dies geht wahrscheinlich auf deine Wanderungen zurück, und diese Informationen helfen dir dabei, wenn du es mit Fremden zu tun hast, dich an einige nützliche Tatsachen über ihr Volk zu erinnern, oder an ein paar Bruchstücke der jeweiligen Sprache.",
  },
  shadowPath: {
    name: "Wandertrieb",
    description:
      "Zwar mag es die Pflicht von Boten sein, in weit entfernte Länder zu reisen, doch birgt dies auch die Gefahr, dass sie niemals einen Ort finden, für den sie wirklich kämpfen würden. Es ist wahr, die Straße gleitet fort und fort, doch wohin dann?",
  },
};

export const Callings: Calling[] = [captain, messanger];
