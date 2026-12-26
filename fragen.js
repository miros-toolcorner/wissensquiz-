// Die 50 Fragen. Aufbau: [Frage, RICHTIGE Antwort, falsch, falsch, falsch, Zusatzinfo]
// Die richtige Antwort steht immer zuerst. Das Quiz mischt die Antworten bei jedem Start selbst.
// Pro Kategorie 5 Fragen; gespielt wird abwechselnd: 1. Frage jeder Kategorie, dann die 2. usw.
const K = {
  "Schweiz": [
    ["Wie viele Kantone hat die Schweiz?", "26", "23", "24", "28", "Der jüngste Kanton ist der Jura. Er kam 1979 dazu."],
    ["Wie heisst der höchste Gipfel der Schweiz?", "Dufourspitze", "Matterhorn", "Dom", "Jungfrau", "Die Dufourspitze im Monte-Rosa-Massiv ist 4634 Meter hoch."],
    ["Welcher ist der grösste See, der vollständig in der Schweiz liegt?", "Neuenburgersee", "Vierwaldstättersee", "Zürichsee", "Thunersee", "Genfersee und Bodensee sind grösser, gehören aber nur teilweise zur Schweiz."],
    ["In welchem Jahr nahmen die Schweizer Männer das Frauenstimmrecht auf Bundesebene an?", "1971", "1959", "1965", "1981", "1959 war eine erste Abstimmung noch klar gescheitert."],
    ["Wie lang ist der Gotthard-Basistunnel ungefähr?", "57 Kilometer", "35 Kilometer", "47 Kilometer", "67 Kilometer", "Er wurde 2016 eröffnet und löste den Seikan-Tunnel in Japan als längsten Eisenbahntunnel der Welt ab."]
  ],
  "Geografie": [
    ["Welcher ist der flächenmässig kleinste Staat der Welt?", "Vatikanstadt", "Monaco", "San Marino", "Liechtenstein", "Die Vatikanstadt ist nicht einmal einen halben Quadratkilometer gross."],
    ["Wie heisst die Hauptstadt von Australien?", "Canberra", "Sydney", "Melbourne", "Perth", "Canberra wurde eigens als Hauptstadt geplant, weil Sydney und Melbourne sich nicht einig wurden."],
    ["Welcher ist der längste Fluss Europas?", "Wolga", "Donau", "Rhein", "Dnepr", "Die Wolga ist rund 3500 Kilometer lang und mündet ins Kaspische Meer."],
    ["In welchem Land liegt der grösste Teil der Atacama-Wüste?", "Chile", "Mexiko", "Namibia", "Australien", "Die Atacama gilt als trockenste Wüste der Erde ausserhalb der Polargebiete."],
    ["Welches Land hat die meisten Zeitzonen, wenn man Überseegebiete mitzählt?", "Frankreich", "Russland", "USA", "China", "Dank Gebieten wie Französisch-Polynesien kommt Frankreich auf 12. Russland hat 11."]
  ],
  "Natur und Tiere": [
    ["Welches ist das schnellste Landtier?", "Gepard", "Löwe", "Gabelbock", "Windhund", "Auf kurzer Strecke erreicht ein Gepard rund 100 Kilometer pro Stunde."],
    ["Wie viele Herzen hat ein Oktopus?", "Drei", "Eines", "Zwei", "Fünf", "Zwei Herzen versorgen die Kiemen, das dritte den restlichen Körper."],
    ["Welcher dieser Nadelbäume verliert im Winter seine Nadeln?", "Lärche", "Fichte", "Weisstanne", "Arve", "Im Herbst färben sich die Lärchen goldgelb, zum Beispiel im Engadin."],
    ["Welches dieser Säugetiere kann wirklich fliegen und nicht nur gleiten?", "Fledermaus", "Gleithörnchen", "Riesengleiter", "Gleitbeutler", "Fledertiere sind die einzigen Säugetiere, die aktiv fliegen."],
    ["Wie lange ist eine Elefantenkuh ungefähr trächtig?", "22 Monate", "9 Monate", "13 Monate", "30 Monate", "Das ist die längste Tragzeit aller Landsäugetiere."]
  ],
  "Geschichte": [
    ["In welchem Jahr fiel die Berliner Mauer?", "1989", "1987", "1990", "1991", "Am 9. November 1989 öffneten sich die Grenzübergänge."],
    ["Wer betrat als erster Mensch den Mond?", "Neil Armstrong", "Buzz Aldrin", "Juri Gagarin", "Michael Collins", "Buzz Aldrin folgte kurz danach. Michael Collins blieb in der Umlaufbahn."],
    ["Welche Stadt wurde im Jahr 79 beim Ausbruch des Vesuvs verschüttet?", "Pompeji", "Karthago", "Troja", "Ephesos", "Auch das benachbarte Herculaneum wurde damals zerstört."],
    ["Wer entwickelte um 1450 in Europa den Buchdruck mit beweglichen Lettern?", "Johannes Gutenberg", "Martin Luther", "Leonardo da Vinci", "Nikolaus Kopernikus", "Sein berühmtestes Werk ist die Gutenberg-Bibel aus Mainz."],
    ["Wie lange dauerte der Hundertjährige Krieg?", "116 Jahre", "84 Jahre", "100 Jahre", "130 Jahre", "England und Frankreich kämpften mit Unterbrüchen von 1337 bis 1453."]
  ],
  "Musik": [
    ["Welche Gruppe gewann 1974 mit «Waterloo» den Eurovision Song Contest?", "ABBA", "Boney M.", "Roxette", "Ace of Base", "Der Wettbewerb fand in Brighton in England statt."],
    ["Aus welcher Stadt stammen die Beatles?", "Liverpool", "Manchester", "London", "Birmingham", "Berühmt wurde dort vor allem der Cavern Club."],
    ["Wie viele Tasten hat ein modernes Klavier normalerweise?", "88", "76", "84", "92", "52 davon sind weiss und 36 schwarz."],
    ["Wer komponierte die Oper «Die Zauberflöte»?", "Wolfgang Amadeus Mozart", "Ludwig van Beethoven", "Joseph Haydn", "Giuseppe Verdi", "Sie wurde 1791 in Wien uraufgeführt, gut zwei Monate vor Mozarts Tod."],
    ["Zu welcher Instrumentenfamilie gehört das Saxofon?", "Holzblasinstrumente", "Blechblasinstrumente", "Streichinstrumente", "Schlaginstrumente", "Es ist zwar aus Metall, der Ton entsteht aber mit einem Rohrblatt wie bei der Klarinette."]
  ],
  "Wissenschaft": [
    ["Welcher ist der grösste Planet unseres Sonnensystems?", "Jupiter", "Saturn", "Neptun", "Uranus", "Der Durchmesser von Jupiter ist rund elfmal so gross wie jener der Erde."],
    ["Welches chemische Symbol steht für Gold?", "Au", "Ag", "Go", "Gd", "Au kommt vom lateinischen Wort Aurum. Ag steht für Silber."],
    ["Welches Gas macht den grössten Teil unserer Luft aus?", "Stickstoff", "Sauerstoff", "Kohlendioxid", "Argon", "Luft besteht zu rund 78 Prozent aus Stickstoff und zu 21 Prozent aus Sauerstoff."],
    ["Wie lange braucht das Licht von der Sonne bis zur Erde?", "Rund 8 Minuten", "Rund 8 Sekunden", "Rund 1 Stunde", "Rund 1 Tag", "Es legt dabei etwa 150 Millionen Kilometer zurück."],
    ["Wie viele Knochen hat ein erwachsener Mensch normalerweise?", "206", "156", "256", "306", "Babys haben mehr. Einige Knochen wachsen später zusammen."]
  ],
  "Essen und Trinken": [
    ["Woraus wird Hummus hauptsächlich gemacht?", "Kichererbsen", "Linsen", "Weisse Bohnen", "Grüne Erbsen", "Das arabische Wort «hummus» bedeutet Kichererbse."],
    ["Welcher Käse gehört in ein klassisches Tiramisu?", "Mascarpone", "Ricotta", "Mozzarella", "Gorgonzola", "«Tiramisù» heisst auf Italienisch so viel wie «zieh mich hoch»."],
    ["Woraus besteht Marzipan neben Zucker hauptsächlich?", "Mandeln", "Haselnüssen", "Baumnüssen", "Cashewkernen", "Wird es mit Aprikosen- oder Pfirsichkernen gemacht, heisst es Persipan."],
    ["Welches Gewürz gilt als das teuerste der Welt?", "Safran", "Vanille", "Kardamom", "Zimt", "Für ein Kilo braucht es weit über 100 000 Blüten. Im Walliser Dorf Mund wird Safran angebaut."],
    ["Woher stammt die Tomate ursprünglich?", "Südamerika", "Italien", "Indien", "Nordafrika", "Nach Europa kam sie erst im 16. Jahrhundert."]
  ],
  "Film und Kultur": [
    ["Wer malte die «Mona Lisa»?", "Leonardo da Vinci", "Michelangelo", "Raffael", "Sandro Botticelli", "Das Bild hängt im Louvre in Paris."],
    ["Wie heisst die Eule von Harry Potter?", "Hedwig", "Errol", "Pigwidgeon", "Krummbein", "Errol und Pigwidgeon sind Eulen der Weasleys. Krummbein ist Hermines Kater."],
    ["In welcher Stadt steht die Sagrada Família?", "Barcelona", "Madrid", "Sevilla", "Lissabon", "An der Kirche von Antoni Gaudí wird seit 1882 gebaut."],
    ["Wer schrieb «Heidi»?", "Johanna Spyri", "Astrid Lindgren", "Lisa Tetzner", "Else Ury", "Der erste Band erschien 1880."],
    ["Welcher dieser Filme gewann 11 Oscars?", "Titanic", "Avatar", "Gladiator", "Forrest Gump", "11 Oscars gewannen auch «Ben Hur» und «Der Herr der Ringe: Die Rückkehr des Königs»."]
  ],
  "Sport": [
    ["In welcher Sportart gibt es Birdie und Eagle?", "Golf", "Tennis", "Cricket", "Badminton", "Ein Birdie ist ein Schlag unter Par, ein Eagle sind zwei."],
    ["Wie viele Spieler eines Teams stehen beim Hallenvolleyball auf dem Feld?", "6", "5", "7", "8", "Beim Beachvolleyball sind es nur zwei."],
    ["Wie lang ist ein Marathon?", "42,195 Kilometer", "40 Kilometer", "41,295 Kilometer", "43,5 Kilometer", "Die Distanz geht auf die Olympischen Spiele 1908 in London zurück."],
    ["Wie oft gewann Roger Federer das Einzel in Wimbledon?", "8 Mal", "6 Mal", "7 Mal", "10 Mal", "Sein erster Titel war 2003, der letzte 2017."],
    ["Wo fanden 1896 die ersten Olympischen Spiele der Neuzeit statt?", "Athen", "Paris", "London", "Rom", "Paris war 1900 an der Reihe."]
  ],
  "Sprache und Alltag": [
    ["Wie viele Felder hat ein Schachbrett?", "64", "48", "81", "100", "Es sind 8 mal 8 Felder, je zur Hälfte hell und dunkel."],
    ["Für welche Zahl steht das römische L?", "50", "10", "100", "500", "C steht für 100 und D für 500."],
    ["Was heisst «domani» auf Deutsch?", "Morgen", "Sonntag", "Gestern", "Heute", "Sonntag heisst auf Italienisch «domenica»."],
    ["Wie viele Augen hat ein normaler Würfel insgesamt?", "21", "18", "20", "24", "Gegenüberliegende Seiten ergeben zusammen immer 7."],
    ["Welche Sprache hat weltweit am meisten Muttersprachler?", "Mandarin-Chinesisch", "Englisch", "Spanisch", "Hindi", "Zählt man alle Sprechenden, also auch Fremdsprachler, liegt Englisch vorne."]
  ]
};
const kat = Object.keys(K);
export const FRAGEN = [];
for (let r = 0; r < Math.max(...kat.map(k => K[k].length)); r++)
  for (const k of kat) { const f = K[k][r]; if (f) FRAGEN.push({ kat: k, text: f[0], a: f.slice(1, 5), info: f[5] || "" }); }
