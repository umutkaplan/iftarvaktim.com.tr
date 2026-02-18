export interface Hadith {
  text: string;
  source: string;
}

export const hadiths: Hadith[] = [
  {
    text: "Oruç bir kalkandır. Oruçlu kimse kötü söz söylemesin, cahilce davranmasın.",
    source: "Buhârî, Savm 2"
  },
  {
    text: "Kim inanarak ve karşılığını yalnız Allah'tan bekleyerek Ramazan orucunu tutarsa, geçmiş günahları bağışlanır.",
    source: "Buhârî, Îmân 28"
  },
  {
    text: "Oruçlu kimsenin yemesini, içmesini ben yasakladım. Yemek de içmek de benim elimdedir.",
    source: "Kudsi Hadis, Buhârî"
  },
  {
    text: "Sahura kalkın, çünkü sahurda bereket vardır.",
    source: "Buhârî, Savm 20"
  },
  {
    text: "İftarı acele yapın, sahuru geciktirin.",
    source: "Buhârî, Savm 45"
  },
  {
    text: "Ramazan ayı girdiğinde cennetin kapıları açılır, cehennemin kapıları kapanır ve şeytanlar zincire vurulur.",
    source: "Buhârî, Savm 5"
  },
  {
    text: "Oruçlunun iki sevinci vardır: Biri iftar ettiği zaman, diğeri Rabbine kavuştuğu zaman.",
    source: "Müslim, Sıyâm 163"
  },
  {
    text: "Her kim bir oruçluya iftar ettirirse, oruçlunun sevabı kadar sevap alır.",
    source: "Tirmizî, Savm 82"
  },
  {
    text: "Allah'ım! Senin rızan için oruç tuttum, senin verdiğin rızıkla iftar ettim.",
    source: "İftar Duası"
  },
  {
    text: "Üç kişinin duası geri çevrilmez: Oruçlunun iftar vaktindeki duası, adil devlet başkanının duası ve mazlumun duası.",
    source: "Tirmizî, Deavât 128"
  },
];

export function getRandomHadith(): Hadith {
  return hadiths[Math.floor(Math.random() * hadiths.length)];
}
