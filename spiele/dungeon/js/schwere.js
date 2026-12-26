// schwere.js — wie schwer es ist: alles, womit man die Schwierigkeit der Ebenen einstellt, an einer Stelle.
//
// Der Held wird unterwegs durch Ausruestung, Stufen und Raenge drei- bis viermal so stark. Darum wachsen seine Gegner mit jeder Ebene mit: Sie halten mehr aus und
// schlagen haerter zu als ihre Grundwerte, und es fallen seltener Heiltraenke. Sonst waeren die Ebenen 2 und 3 leichter als die erste, und erst der
// Pfarrer waere wieder schwer. Jede Ebene soll etwas schwerer sein als die davor, und der Pfarrer der Schluss davon, aber kein Sprung.
// Der Pfarrer selbst steht in boss.js, die Einzelgaenger in unholde.js, die Faehigkeiten (TREFFER) in klassen.js. Wer dort etwas aendert, prueft hier mit.
// Eingestellt mit einem Spielautomaten, der sich durch den ersten Durchgang kaempft (Konzept, Abschnitt "Wie schwer es ist"). Wer mit einem starken Helden
// neu anfaengt, trifft auf dieselben Gegner und behaelt seinen Vorsprung, das ist so gewollt.
// Kein Modul; globale Funktionen. Es rechnet damit: gegner.js.

// ---- Konstanten zum Nachjustieren -------------------------------------
var ZAEH = [0, 3.2, 4.2, 4.5, 3.5];            // je Ebene: so viel mehr halten sie aus als ihre Grundwerte in gegner.js, gegner2.js, gegner3.js (Zinswichte nicht)
var ZAEH_SPINNE = 3;                           // Spinnen bleiben zerbrechlich
var HAERTE = [0, 1, 0.9, 0.9, 0.95];           // je Ebene: so viel haerter schlagen sie zu als ihre Grundwerte
var EILE = [0, 1, 1.2, 1.25, 1.25];            // je Ebene: so viel schneller kommen die Langsamen (Spinnen und Zinswichte sind schnell genug); ein Held laeuft doppelt so schnell
var TRANK_CHANCE = [0, 0.2, 0.15, 0.14, 0.14]; // je Ebene: Chance auf einen Heiltrank, wenn einer faellt
var EINSTECKEN = 2;                            // jeder Schlag gegen den Helden zaehlt so oft. Leben und Schaden sind am Anfang groesser als frueher, damit ein gutes
                                               // Stueck (+2,5 Schaden, +3 Leben) hilft und nicht gleich alles verdoppelt
var RUEST_REST = 0.4;                          // so viel von jedem Schlag kommt durch, egal wie dick die Ruestung ist
// -----------------------------------------------------------------------

function ebeneGrenze(nr) { return Math.max(1, Math.min(EBENEN_MAX, nr || 1)); }
