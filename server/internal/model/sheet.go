// Package model enthält die Datenstrukturen des Charakterbogens.
//
// Die JSON-Tags spiegeln exakt die TypeScript-Typen des Frontends
// (extention/src/charatersheet/context/CharacterSheetContext.tsx und
// extention/src/assets/WarGear.ts) wider, damit das Frontend die
// Server-Antworten ohne zusätzliches Mapping verwenden kann.
package model

// Weapon entspricht dem TS-Typ Weapon (WarGear.ts).
type Weapon struct {
	Name             string  `json:"name"`
	Damage           int     `json:"damage"`
	Injury           *int 	 `json:"injury"` // verletzung; null erlaubt
	Load             int     `json:"load"`   // belastung
	CombatCapability string  `json:"combatCapability"`
	Description      *string `json:"description"`
	Sharp		     bool 	 `json:"sharp"`
}

// Armor entspricht dem TS-Typ Armor (WarGear.ts).
type Armor struct {
	Name       string `json:"name"`
	Protection string `json:"protection"`
	Load       int    `json:"load"`
}

// Helm entspricht dem TS-Typ Helm (WarGear.ts).
type Helm struct {
	Name       string `json:"name"`
	Protection string `json:"protection"`
	Load       int    `json:"load"`
}

// Shield entspricht dem TS-Typ Shield (WarGear.ts).
type Shield struct {
	Name   string `json:"name"`
	Parry  int    `json:"parry"`
	Load   int    `json:"load"`
}

type Skills struct {
	Strength   []Skill `json:"strength"`
	Wits       []Skill `json:"wits"`
	Heart      []Skill `json:"heart"`
}

type Skill struct {
	Name string `json:"name"`
	Value int    `json:"value"`
	Favorite bool `json:"favorite"`
}

type Item struct {
	Name  string `json:"name"`
	Skill string `json:"skill"`
}

type CombatCapability struct {
	Name string `json:"name"`
	Value int `json:"value"`
}

// Sheet entspricht dem TS-Typ Sheet (CharacterSheetContext.tsx).
type Sheet struct {
	Treasure   int      `json:"treasure"`
	Adventure  int      `json:"adventure"`
	Skill      int      `json:"skill"`
	Fellowship int      `json:"fellowship"`
	Culture    string   `json:"culture"`
	Blessing   string   `json:"blessing"`
	Calling    string   `json:"calling"`
	ShadowPath string   `json:"shadowPath"`
	Patreon    string   `json:"patreon"`
	Features   []string `json:"features"`
	Flaws      []string `json:"flaws"`
	Strength   int      `json:"strength"`
	Endurance  int      `json:"endurance"`
	Heart      int      `json:"heart"`
	Hope       int      `json:"hope"`
	Wits       int      `json:"wits"`
	Parry      int      `json:"parry"`
	Skills     Skills   `json:"skills"`
	Weapons    []Weapon `json:"weapons"`
	Armor      *Armor   `json:"armor"`
	Helm       *Helm    `json:"helm"`
	Shield     *Shield  `json:"shield"`
	CombatCapabilities []CombatCapability `json:"combatCapabilities"`
	Items      []Item   `json:"items"`
	Rewards    []string `json:"rewards"`
}

// Character entspricht dem TS-Typ Character (CharacterSheetContext.tsx).
// Die PlayerId ist die Owlbear-Rodeo-Spieler-ID.
type Character struct {
	ID    	 string  `json:"id"`
	PlayerId string  `json:"playerId"`
	RoomId   *string `json:"roomId"` // Owlbear-Rodeo-Raum-ID, nullable
	Name     string  `json:"name"`
	Sheet    Sheet   `json:"sheet"`
}
