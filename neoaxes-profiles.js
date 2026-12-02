/* NeoAxes profiles: the closest countries, movements and figures, each drawn as its own little flower.
   No photographs are used. A profile's flower is generated from its axis values, so you can compare its shape with yours.
   Country positions are the author's rough judgement of each country's policy and political culture. They are not survey data,
   and a country is not a person: read them as loose reference points. Movements and figures come from your closest traditions.
   Historical states (hist: true, with an era) are judged across their whole period; regimes changed over time, so each is a blend. */
(function () {
  "use strict";
  var AXIS_ORDER = ["ECON", "CULT", "LIB", "NAT", "ECOL", "INST", "TECH", "FORCE"];
  /* Values run -1 (left pole) to +1 (right pole) in AXIS_ORDER: Market-led/State-led, Traditional/Progressive, Liberty-first/Order-first,
     Cosmopolitan/National-first, Growth-first/Ecology-first, Institutionalist/Insurgent, Tech-cautious/Tech-forward, Peace-first/Strength-first. */
  var COUNTRIES = [
    { id: "SE", name: "Sweden", v: [0.55, 0.8, -0.3, -0.4, 0.5, -0.6, 0.3, -0.1] },
    { id: "DK", name: "Denmark", v: [0.5, 0.7, -0.1, 0.1, 0.5, -0.6, 0.3, 0.0] },
    { id: "NO", name: "Norway", v: [0.6, 0.7, -0.3, -0.2, 0.3, -0.6, 0.2, -0.1] },
    { id: "FI", name: "Finland", v: [0.5, 0.6, -0.2, -0.1, 0.4, -0.6, 0.4, 0.1] },
    { id: "NL", name: "Netherlands", v: [0.2, 0.7, -0.1, 0.0, 0.4, -0.3, 0.3, 0.0] },
    { id: "DE", name: "Germany", v: [0.3, 0.5, 0.0, -0.2, 0.5, -0.4, 0.1, -0.1] },
    { id: "FR", name: "France", v: [0.5, 0.4, 0.1, 0.1, 0.3, 0.1, 0.2, 0.3] },
    { id: "GB", name: "United Kingdom", v: [0.1, 0.5, 0.0, 0.0, 0.3, -0.2, 0.3, 0.3] },
    { id: "CH", name: "Switzerland", v: [-0.3, 0.3, -0.3, 0.3, 0.3, -0.6, 0.3, 0.0] },
    { id: "PL", name: "Poland", v: [0.1, -0.5, 0.2, 0.6, -0.2, 0.1, 0.2, 0.5] },
    { id: "HU", name: "Hungary", v: [0.0, -0.7, 0.5, 0.8, -0.3, 0.3, 0.0, 0.4] },
    { id: "RU", name: "Russia", v: [0.3, -0.8, 0.8, 0.8, -0.4, 0.4, 0.2, 0.9] },
    { id: "TR", name: "Turkey", v: [0.1, -0.6, 0.7, 0.7, -0.2, 0.3, 0.3, 0.7] },
    { id: "US", name: "United States", v: [-0.5, 0.1, -0.2, 0.3, -0.1, 0.3, 0.7, 0.7] },
    { id: "CA", name: "Canada", v: [0.2, 0.7, -0.2, -0.2, 0.3, -0.4, 0.3, 0.0] },
    { id: "MX", name: "Mexico", v: [0.1, -0.3, 0.1, 0.4, 0.0, 0.2, 0.1, 0.1] },
    { id: "BR", name: "Brazil", v: [0.1, -0.2, 0.2, 0.3, 0.1, 0.2, 0.2, 0.2] },
    { id: "AR", name: "Argentina", v: [0.3, 0.2, 0.0, 0.2, 0.0, 0.4, 0.1, 0.1] },
    { id: "CL", name: "Chile", v: [-0.3, 0.3, 0.0, 0.1, 0.2, 0.1, 0.2, 0.0] },
    { id: "CR", name: "Costa Rica", v: [0.3, 0.3, -0.3, -0.2, 0.7, -0.5, 0.1, -0.7] },
    { id: "ZA", name: "South Africa", v: [0.4, 0.1, 0.0, 0.1, 0.0, 0.1, 0.0, 0.0] },
    { id: "IL", name: "Israel", v: [-0.1, -0.2, 0.2, 0.6, 0.0, 0.2, 0.8, 0.9] },
    { id: "IR", name: "Iran", v: [0.4, -0.9, 0.9, 0.8, -0.2, 0.2, 0.0, 0.8] },
    { id: "SA", name: "Saudi Arabia", v: [0.2, -0.9, 0.9, 0.6, -0.4, -0.3, 0.4, 0.5] },
    { id: "IN", name: "India", v: [0.1, -0.4, 0.3, 0.6, -0.1, 0.0, 0.5, 0.5] },
    { id: "CN", name: "China", v: [0.6, -0.4, 0.9, 0.7, 0.1, -0.7, 0.8, 0.7] },
    { id: "VN", name: "Vietnam", v: [0.4, -0.5, 0.8, 0.6, 0.0, -0.5, 0.5, 0.4] },
    { id: "JP", name: "Japan", v: [-0.1, -0.1, 0.2, 0.5, 0.2, -0.3, 0.6, 0.1] },
    { id: "KR", name: "South Korea", v: [-0.1, 0.0, 0.2, 0.4, 0.1, 0.0, 0.8, 0.5] },
    { id: "SG", name: "Singapore", v: [-0.3, -0.2, 0.8, 0.1, 0.1, -0.7, 0.8, 0.4] },
    { id: "AU", name: "Australia", v: [0.0, 0.5, 0.1, 0.0, 0.1, -0.3, 0.3, 0.2] },
    { id: "NZ", name: "New Zealand", v: [0.1, 0.7, -0.2, -0.2, 0.4, -0.5, 0.3, -0.2] },

    /* Historical states, roughly in time order. Era = the period the placement describes. */
    { id: "h-egypt", name: "Pharaonic Egypt", era: "c. 3100–30 BC", hist: true, v: [0.7, -0.9, 0.8, 0.5, -0.2, -0.9, 0.0, 0.6] },
    { id: "h-athens", name: "Classical Athens", era: "508–322 BC", hist: true, v: [0.0, -0.3, 0.0, 0.7, -0.2, 0.3, 0.3, 0.5] },
    { id: "h-sparta", name: "Sparta", era: "c. 800–192 BC", hist: true, v: [0.5, -0.9, 0.95, 0.9, -0.2, -0.5, -0.4, 1.0] },
    { id: "h-carthage", name: "Carthage", era: "814–146 BC", hist: true, v: [-0.5, -0.6, 0.3, 0.4, -0.3, -0.4, 0.3, 0.7] },
    { id: "h-romrep", name: "Roman Republic", era: "509–27 BC", hist: true, v: [0.1, -0.7, 0.4, 0.6, -0.3, -0.5, 0.2, 0.8] },
    { id: "h-qin", name: "Qin dynasty", era: "221–206 BC", hist: true, v: [0.8, -0.5, 1.0, 0.7, -0.3, 0.4, 0.4, 0.95] },
    { id: "h-romemp", name: "Roman Empire", era: "27 BC–476 AD", hist: true, v: [0.2, -0.6, 0.6, 0.2, -0.3, -0.4, 0.4, 0.9] },
    { id: "h-byz", name: "Byzantine Empire", era: "330–1453", hist: true, v: [0.5, -0.9, 0.8, 0.4, -0.2, -0.7, 0.1, 0.6] },
    { id: "h-tang", name: "Tang dynasty", era: "618–907", hist: true, v: [0.1, -0.4, 0.6, -0.2, -0.2, -0.6, 0.6, 0.7] },
    { id: "h-abbasid", name: "Abbasid Caliphate", era: "750–1258", hist: true, v: [0.2, -0.6, 0.7, -0.3, -0.2, -0.6, 0.7, 0.6] },
    { id: "h-iceland", name: "Icelandic Commonwealth", era: "930–1262", hist: true, v: [-0.8, -0.6, -0.6, 0.5, -0.1, -0.2, -0.2, -0.2] },
    { id: "h-hre", name: "Holy Roman Empire", era: "800–1806", hist: true, v: [-0.3, -0.8, 0.2, -0.3, -0.2, -0.7, -0.2, 0.3] },
    { id: "h-song", name: "Song dynasty", era: "960–1279", hist: true, v: [-0.2, -0.5, 0.5, 0.1, -0.2, -0.6, 0.7, -0.1] },
    { id: "h-mongol", name: "Mongol Empire", era: "1206–1368", hist: true, v: [-0.2, -0.2, 0.6, -0.1, -0.3, 0.3, 0.4, 1.0] },
    { id: "h-mali", name: "Mali Empire", era: "c. 1235–1670", hist: true, v: [0.0, -0.7, 0.5, -0.2, -0.1, -0.6, 0.0, 0.5] },
    { id: "h-ottoman", name: "Ottoman Empire", era: "1299–1922", hist: true, v: [0.4, -0.8, 0.7, -0.2, -0.2, -0.7, 0.0, 0.8] },
    { id: "h-venice", name: "Republic of Venice", era: "697–1797", hist: true, v: [-0.6, -0.5, 0.5, 0.2, -0.2, -0.9, 0.5, 0.6] },
    { id: "h-aztec", name: "Aztec Empire", era: "1428–1521", hist: true, v: [0.5, -0.95, 0.9, 0.7, 0.0, -0.7, -0.2, 1.0] },
    { id: "h-inca", name: "Inca Empire", era: "1438–1533", hist: true, v: [0.95, -0.8, 0.9, 0.5, 0.3, -0.8, -0.1, 0.8] },
    { id: "h-mughal", name: "Mughal Empire", era: "1526–1857", hist: true, v: [0.3, -0.6, 0.6, -0.1, -0.2, -0.7, 0.2, 0.8] },
    { id: "h-plc", name: "Polish–Lithuanian Commonwealth", era: "1569–1795", hist: true, v: [-0.4, -0.6, -0.5, 0.0, -0.2, -0.2, -0.1, 0.2] },
    { id: "h-dutch", name: "Dutch Republic", era: "1581–1795", hist: true, v: [-0.7, 0.0, -0.3, 0.2, -0.1, -0.4, 0.6, 0.5] },
    { id: "h-spain", name: "Spanish Empire", era: "1492–1898", hist: true, v: [0.2, -0.95, 0.85, 0.4, -0.2, -0.7, -0.2, 0.9] },
    { id: "h-ancien", name: "Ancien Régime France", era: "1589–1789", hist: true, v: [0.3, -0.8, 0.8, 0.5, -0.2, -0.8, 0.2, 0.8] },
    { id: "h-tokugawa", name: "Tokugawa Japan", era: "1603–1868", hist: true, v: [0.1, -0.9, 0.95, 0.8, 0.1, -0.9, -0.5, 0.0] },
    { id: "h-qing", name: "Qing China", era: "1644–1912", hist: true, v: [0.3, -0.85, 0.8, 0.3, -0.2, -0.8, -0.2, 0.5] },
    { id: "h-prussia", name: "Kingdom of Prussia", era: "1701–1871", hist: true, v: [0.2, -0.7, 0.8, 0.7, -0.2, -0.7, 0.2, 0.9] },
    { id: "h-ruse", name: "Russian Empire", era: "1721–1917", hist: true, v: [0.1, -0.9, 0.9, 0.6, -0.3, -0.7, 0.0, 0.8] },
    { id: "h-usearly", name: "Early American Republic", era: "1789–1830", hist: true, v: [-0.6, -0.5, -0.2, 0.5, -0.2, 0.2, 0.4, 0.3] },
    { id: "h-jacobin", name: "Jacobin France", era: "1793–1794", hist: true, v: [0.7, 0.7, 0.9, 0.7, -0.1, 1.0, 0.3, 0.9] },
    { id: "h-napoleon", name: "Napoleonic France", era: "1804–1815", hist: true, v: [0.3, 0.1, 0.8, 0.7, -0.2, 0.4, 0.5, 1.0] },
    { id: "h-victorian", name: "Victorian Britain and its Empire", era: "1837–1901", hist: true, v: [-0.7, -0.5, 0.2, 0.3, -0.4, -0.6, 0.8, 0.7] },
    { id: "h-csa", name: "Confederate States of America", era: "1861–1865", hist: true, v: [-0.2, -0.95, 0.9, 0.8, -0.2, 0.3, 0.1, 0.9] },
    { id: "h-commune", name: "Paris Commune", era: "1871", hist: true, v: [0.8, 0.6, -0.6, -0.3, 0.0, 0.95, 0.2, 0.2] },
    { id: "h-third", name: "French Third Republic", era: "1870–1940", hist: true, v: [-0.1, 0.0, 0.1, 0.4, -0.2, -0.2, 0.4, 0.5] },
    { id: "h-gerempire", name: "German Empire", era: "1871–1918", hist: true, v: [0.3, -0.6, 0.7, 0.7, -0.3, -0.6, 0.7, 0.8] },
    { id: "h-ahu", name: "Austria-Hungary", era: "1867–1918", hist: true, v: [-0.1, -0.6, 0.5, -0.2, -0.2, -0.8, 0.3, 0.4] },
    { id: "h-meiji", name: "Imperial Japan", era: "1868–1945", hist: true, v: [0.3, -0.8, 0.9, 0.95, -0.3, 0.1, 0.7, 1.0] },
    { id: "h-roc", name: "Republic of China on the mainland", era: "1912–1949", hist: true, v: [0.2, -0.3, 0.6, 0.7, -0.3, 0.2, 0.2, 0.6] },
    { id: "h-ethiopia", name: "Ethiopian Empire", era: "1930–1974", hist: true, v: [0.3, -0.9, 0.9, 0.7, -0.1, -0.6, 0.0, 0.6] },
    { id: "h-ussr-s", name: "Soviet Union under Stalin", era: "1924–1953", hist: true, v: [0.98, -0.3, 1.0, 0.6, -0.4, 0.6, 0.8, 1.0] },
    { id: "h-ussr-b", name: "Soviet Union under Brezhnev", era: "1964–1982", hist: true, v: [0.9, -0.5, 0.85, 0.4, -0.3, -0.6, 0.5, 0.9] },
    { id: "h-ussr-g", name: "Soviet Union under Gorbachev", era: "1985–1991", hist: true, v: [0.7, 0.1, 0.4, 0.1, 0.1, 0.2, 0.5, 0.4] },
    { id: "h-weimar", name: "Weimar Germany", era: "1919–1933", hist: true, v: [0.4, 0.4, -0.1, 0.5, -0.1, 0.4, 0.5, 0.3] },
    { id: "h-nazi", name: "Nazi Germany", era: "1933–1945", hist: true, v: [0.5, -0.7, 1.0, 1.0, -0.2, 0.7, 0.6, 1.0] },
    { id: "h-italyf", name: "Fascist Italy", era: "1922–1943", hist: true, v: [0.6, -0.6, 0.95, 0.9, -0.2, 0.5, 0.7, 1.0] },
    { id: "h-franco", name: "Francoist Spain", era: "1939–1975", hist: true, v: [0.4, -0.95, 0.95, 0.9, -0.2, -0.4, -0.2, 0.8] },
    { id: "h-salazar", name: "Estado Novo Portugal", era: "1933–1974", hist: true, v: [0.4, -0.9, 0.9, 0.7, -0.2, -0.6, -0.3, 0.6] },
    { id: "h-vichy", name: "Vichy France", era: "1940–1944", hist: true, v: [0.3, -0.9, 0.9, 0.8, -0.1, -0.3, -0.1, 0.5] },
    { id: "h-austrofascist", name: "Austrian Ständestaat", era: "1934–1938", hist: true, v: [0.4, -0.9, 0.9, 0.7, -0.2, -0.4, -0.2, 0.6] },
    { id: "h-greekjunta", name: "Greek military junta", era: "1967–1974", hist: true, v: [0.2, -0.9, 0.9, 0.8, -0.3, -0.2, 0.0, 0.8] },
    { id: "h-spanrep", name: "Second Spanish Republic", era: "1931–1939", hist: true, v: [0.5, 0.7, -0.3, 0.0, 0.0, 0.5, 0.4, 0.1] },
    { id: "h-pol2", name: "Second Polish Republic", era: "1918–1939", hist: true, v: [0.2, -0.5, 0.4, 0.7, -0.2, 0.0, 0.3, 0.6] },
    { id: "h-cz1", name: "Interwar Czechoslovakia", era: "1918–1938", hist: true, v: [0.2, 0.3, -0.4, 0.1, 0.0, -0.5, 0.5, 0.2] },
    { id: "h-cz2", name: "Socialist Czechoslovakia", era: "1948–1989", hist: true, v: [0.95, -0.3, 0.9, 0.3, -0.2, -0.5, 0.5, 0.6] },
    { id: "h-yug", name: "Yugoslavia under Tito", era: "1945–1980", hist: true, v: [0.6, -0.2, 0.8, 0.1, 0.0, -0.2, 0.5, 0.5] },
    { id: "h-gdr", name: "East Germany", era: "1949–1990", hist: true, v: [0.95, -0.2, 0.95, 0.2, 0.0, -0.6, 0.4, 0.8] },
    { id: "h-prl", name: "Polish People's Republic", era: "1947–1989", hist: true, v: [0.9, -0.3, 0.85, 0.3, -0.2, -0.4, 0.4, 0.6] },
    { id: "h-hun-k", name: "Hungary under Kádár", era: "1956–1988", hist: true, v: [0.8, -0.3, 0.8, 0.2, -0.1, -0.5, 0.3, 0.5] },
    { id: "h-romania", name: "Ceaușescu's Romania", era: "1965–1989", hist: true, v: [0.95, -0.6, 1.0, 0.8, -0.5, -0.3, 0.4, 0.7] },
    { id: "h-albania", name: "Hoxha's Albania", era: "1944–1985", hist: true, v: [0.98, -0.6, 1.0, 0.9, -0.3, 0.2, -0.2, 0.8] },
    { id: "h-maochina", name: "Maoist China", era: "1949–1976", hist: true, v: [0.95, 0.0, 0.95, 0.6, -0.3, 0.9, 0.4, 0.8] },
    { id: "h-khmer", name: "Democratic Kampuchea", era: "1975–1979", hist: true, v: [1.0, -0.4, 1.0, 1.0, 0.2, 0.95, -0.9, 0.9] },
    { id: "h-taiwanml", name: "Taiwan under martial law", era: "1949–1987", hist: true, v: [0.1, -0.5, 0.85, 0.7, -0.3, -0.3, 0.6, 0.8] },
    { id: "h-sviet", name: "South Vietnam", era: "1955–1975", hist: true, v: [-0.1, -0.5, 0.7, 0.6, -0.2, -0.2, 0.1, 0.7] },
    { id: "h-allende", name: "Chile under Allende", era: "1970–1973", hist: true, v: [0.9, 0.5, -0.2, 0.2, 0.0, 0.7, 0.2, 0.1] },
    { id: "h-pinochet", name: "Chile under Pinochet", era: "1973–1990", hist: true, v: [-0.9, -0.8, 0.95, 0.6, -0.4, -0.2, 0.4, 0.8] },
    { id: "h-peron", name: "Peronist Argentina", era: "1946–1955", hist: true, v: [0.6, -0.3, 0.6, 0.7, -0.1, 0.5, 0.3, 0.5] },
    { id: "h-junta", name: "Argentine military junta", era: "1976–1983", hist: true, v: [-0.3, -0.9, 0.98, 0.7, -0.3, -0.3, 0.2, 0.9] },
    { id: "h-brmil", name: "Brazilian military regime", era: "1964–1985", hist: true, v: [-0.1, -0.7, 0.9, 0.6, -0.5, -0.3, 0.4, 0.7] },
    { id: "h-pri", name: "Mexico under the PRI", era: "1929–2000", hist: true, v: [0.4, -0.4, 0.6, 0.5, -0.2, -0.5, 0.1, 0.3] },
    { id: "h-apartheid", name: "Apartheid South Africa", era: "1948–1994", hist: true, v: [0.0, -0.9, 0.95, 0.9, -0.2, -0.4, 0.3, 0.8] },
    { id: "h-rhodesia", name: "Rhodesia", era: "1965–1979", hist: true, v: [-0.3, -0.8, 0.9, 0.9, -0.2, -0.3, 0.1, 0.9] },
    { id: "h-shah", name: "Iran under the Shah", era: "1925–1979", hist: true, v: [0.2, 0.1, 0.9, 0.6, -0.3, -0.4, 0.7, 0.8] },
    { id: "h-kemal", name: "Kemalist Turkey", era: "1923–1938", hist: true, v: [0.4, 0.3, 0.85, 0.8, -0.1, 0.3, 0.6, 0.5] },
    { id: "h-nasser", name: "Egypt under Nasser", era: "1952–1970", hist: true, v: [0.8, -0.1, 0.9, 0.7, -0.1, 0.5, 0.5, 0.8] },
    { id: "h-iraqb", name: "Baathist Iraq", era: "1968–2003", hist: true, v: [0.6, -0.3, 1.0, 0.8, -0.5, 0.3, 0.4, 1.0] },
    { id: "h-libya", name: "Gaddafi's Libya", era: "1969–2011", hist: true, v: [0.7, -0.5, 0.95, 0.7, -0.4, 0.6, 0.2, 0.7] },
    { id: "h-ghana", name: "Ghana under Nkrumah", era: "1957–1966", hist: true, v: [0.7, 0.0, 0.8, 0.3, 0.0, 0.6, 0.5, 0.3] },
    { id: "h-tanzania", name: "Tanzania under Nyerere", era: "1964–1985", hist: true, v: [0.8, -0.2, 0.6, 0.2, 0.1, 0.3, -0.1, 0.2] },
    { id: "h-suharto", name: "Suharto's Indonesia", era: "1967–1998", hist: true, v: [-0.1, -0.6, 0.9, 0.6, -0.5, -0.4, 0.4, 0.7] },
    { id: "h-marcos", name: "Marcos's Philippines", era: "1965–1986", hist: true, v: [0.1, -0.5, 0.9, 0.6, -0.4, -0.2, 0.2, 0.6] }
  ];
  var TAB_LABEL = { countries: "Countries", movements: "Movements", figures: "Figures" };
  var SEGS = [["all", "Closest overall"], ["now", "Present-day"], ["past", "Historical"]];

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function init() { return window.__neoaxes || null; }
  function pct(x) { return Math.round(x * 100); }

  /** A generated flower, one petal per axis; petal length follows the value. Null values show as a short faint petal. */
  function flower(v, size, initials) {
    var n = v.length, R = 50, h = '<svg class="pf-svg" viewBox="-62 -62 124 124" width="' + size + '" height="' + size + '" aria-hidden="true">';
    h += '<circle r="' + R + '" class="pf-ring"/><circle r="' + R * 0.5 + '" class="pf-ring"/>';
    for (var i = 0; i < n; i++) {
      var val = v[i] === null || v[i] === undefined ? 0 : v[i], L = R * (0.2 + 0.8 * (val + 1) / 2), w = L * 0.36, dim = v[i] === null || v[i] === undefined;
      h += '<g transform="rotate(' + i * 360 / n + ')"><path class="pf-pet" style="--i:' + i + ";--c:var(--c-" + AXIS_ORDER[i] + ')" fill-opacity="' + (dim ? 0.12 : 0.55) + '" d="M0 0C' + w * 0.95 + " " + -L * 0.28 + " " + w * 0.75 + " " + -L * 0.78 + " 0 " + -L + "C" + -w * 0.75 + " " + -L * 0.78 + " " + -w * 0.95 + " " + -L * 0.28 + ' 0 0Z"/></g>';
    }
    h += '<circle r="' + (initials ? 13 : 7) + '" class="pf-core"/>' + (initials ? '<text class="pf-ini" y="4" text-anchor="middle">' + esc(initials) + "</text>" : "") + "</svg>";
    return h;
  }
  function initialsOf(name) { var p = name.replace(/\./g, "").split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); }
  function strongest(v) { var b = 0; v.forEach(function (x, i) { if (x !== null && (v[b] === null || Math.abs(x) > Math.abs(v[b]))) b = i; }); return b; }
  function ok(M) { return M.axes.length === AXIS_ORDER.length && M.axes.every(function (a, i) { return a.id === AXIS_ORDER[i]; }); }

  function card(name, sub, v, close, note, ini) {
    return '<article class="pf-card" style="--c:var(--c-' + AXIS_ORDER[strongest(v)] + ')"><div class="pf-fl">' + flower(v, 74, ini) + '</div><div class="pf-t"><b>' + esc(name) + "</b><span>" + esc(sub) + "</span>" +
      (close === null ? "" : '<i class="pf-bar" aria-hidden="true"><u style="width:' + pct(close) + '%"></u></i>') + (note ? "<em>" + esc(note) + "</em>" : "") + "</div></article>";
  }
  function gapNote(M, gaps) {
    if (!gaps || !gaps.length) return "";
    var g = gaps[0], ax = M.axes.filter(function (a) { return a.id === g.axis; })[0]; return "Differs most on " + ax.name.toLowerCase() + ": you are more " + (g.gap > 0 ? ax.right : ax.left).toLowerCase() + ".";
  }

  /** The panel. res = your result, ms = matched traditions (closest first). */
  function panel(res, ms) {
    var N = init(); if (!N || !ok(N.MODEL) || !ms || !ms.length) return "";
    var M = N.MODEL, S = N.S, yourV = res.axes.map(function (a) { return a.score; });
    var ranked = S.match({ axes: M.axes, scoring: M.scoring, prototypes: COUNTRIES.map(function (c) { return { id: c.id, name: c.name, desc: "", v: c.v }; }) }, res), byId = {};
    COUNTRIES.forEach(function (c) { byId[c.id] = c; });
    var lists = {
      all: ranked.slice(0, 8),
      now: ranked.filter(function (m) { return !byId[m.id].hist; }).slice(0, 6),
      past: ranked.filter(function (m) { return byId[m.id].hist; }).slice(0, 8)
    };
    function cCard(m) { var c = byId[m.id]; return card(c.name, (c.hist ? c.era : m.id) + " · " + pct(m.closeness) + "% close", c.v, m.closeness, gapNote(M, m.gaps)); }
    var protoV = {}; M.prototypes.forEach(function (p) { protoV[p.id] = p.v; });
    var TR = window.TRAD || {}, mv = [], fg = [], seenM = {}, seenF = {}, take = [3, 2, 1], takeF = [4, 3, 2];
    ms.slice(0, 3).forEach(function (m, k) {
      var t = TR[m.id] || {}, v = protoV[m.id] || yourV;
      (t.m || []).slice(0, take[k]).forEach(function (x) { if (!seenM[x]) { seenM[x] = 1; mv.push({ name: x, via: m.name, close: m.closeness, v: v }); } });
      (t.f || []).slice(0, takeF[k]).forEach(function (x) { if (!seenF[x]) { seenF[x] = 1; fg.push({ name: x, via: m.name, close: m.closeness, v: v }); } });
    });
    if (window.NeoFigures) {
      /* figures are scored on the axes themselves, so rank them by distance from you, not by their tradition */
      try { fg = window.NeoFigures.match(S, res).slice(0, 8).map(function (m) { return { name: m.name, via: "", close: m.closeness, v: m.v, gaps: m.gaps }; }); } catch (e) {}
    }
    var tabs = ["countries", "movements", "figures"].map(function (k, i) { return '<button type="button" role="tab" class="pf-tab" data-pf="' + k + '" aria-selected="' + (i === 0) + '">' + TAB_LABEL[k] + "</button>"; }).join("");
    var segs = SEGS.map(function (s, i) { return '<button type="button" class="pf-seg" data-seg="' + s[0] + '" aria-pressed="' + (i === 0) + '">' + s[1] + "</button>"; }).join("");
    var grids = SEGS.map(function (s, i) { return '<div class="pf-grid" data-pf-seg="' + s[0] + '"' + (i ? " hidden" : "") + ">" + lists[s[0]].map(cCard).join("") + "</div>"; }).join("");
    return '<section class="panel pf" id="pf"><h3>Closest profiles</h3><p class="sub">Each profile is drawn as its own flower, so you can compare its shape with yours. Pictures are generated from the numbers; no photographs are used.</p>' +
      '<div class="pf-you">' + flower(yourV, 92) + '<p><b>Your flower</b><span>Petals point the way they do on the main flower. Look for profiles with a similar outline.</span></p></div>' +
      '<div class="pf-tabs" role="tablist" aria-label="Kinds of profile">' + tabs + "</div>" +
      '<div data-pf-panel="countries" role="tabpanel"><div class="pf-segs" role="group" aria-label="Which countries to show">' + segs + "</div>" + grids + "</div>" +
      '<div class="pf-grid" data-pf-panel="movements" role="tabpanel" hidden>' + mv.map(function (x) { return card(x.name, "via " + x.via, x.v, x.close, ""); }).join("") + "</div>" +
      '<div class="pf-grid" data-pf-panel="figures" role="tabpanel" hidden>' + fg.map(function (x) { return card(x.name, x.gaps ? pct(x.close) + "% close" : "via " + x.via, x.v, x.close, x.gaps ? gapNote(M, x.gaps) : "", initialsOf(x.name)); }).join("") + "</div>" +
      '<p class="pf-note" id="pf-note">' + NOTES.countries + "</p></section>";
  }
  var NOTES = {
    countries: "Countries and historical states are rough reference points based on the author’s judgement of policy and political culture, not survey data. A state is not a person, and regimes changed over time, so each historical entry blends its whole period. Appearing here is a comparison of shapes, not an endorsement.",
    movements: "Movements and figures come from your closest traditions. Being associated with a tradition does not mean someone shared every one of your views.",
    figures: "Each figure is placed on the eight axes from what they argued and did (the author's rough judgement, not a measurement), then ranked by distance from your result. People changed over time, and being close is a comparison of shapes, not an endorsement."
  };
  document.addEventListener("click", function (e) {
    var sg = e.target.closest && e.target.closest(".pf-seg");
    if (sg) {
      var r = sg.closest(".pf"), s = sg.getAttribute("data-seg");
      r.querySelectorAll(".pf-seg").forEach(function (b) { b.setAttribute("aria-pressed", String(b === sg)); });
      r.querySelectorAll("[data-pf-seg]").forEach(function (g) { g.hidden = g.getAttribute("data-pf-seg") !== s; });
      return;
    }
    var b = e.target.closest && e.target.closest(".pf-tab"); if (!b) return; var root = b.closest(".pf"), k = b.getAttribute("data-pf");
    root.querySelectorAll(".pf-tab").forEach(function (t) { t.setAttribute("aria-selected", String(t === b)); });
    root.querySelectorAll("[data-pf-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-pf-panel") !== k; });
    var n = document.getElementById("pf-note"); if (n) n.textContent = NOTES[k];
  });

  var css = document.createElement("style");
  css.textContent =
    ".pf-you{display:flex;align-items:center;gap:1rem;margin:0 0 1.1rem}.pf-you p{margin:0}.pf-you b{display:block;font:800 1.05rem var(--font-display)}.pf-you span{color:var(--muted);font-size:.85rem}" +
    ".pf-tabs{display:flex;gap:.4rem;margin:0 0 1rem;flex-wrap:wrap}.pf-tab{font:600 .85rem var(--font-body);color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:99px;padding:.5rem .95rem;cursor:pointer;transition:background .2s,color .2s,border-color .2s}.pf-tab:hover{color:var(--ink,#eef0fa)}.pf-tab[aria-selected=true]{color:#0a0c18;background:#eef0fa;border-color:#eef0fa}" +
    ".pf-segs{display:flex;gap:.35rem;margin:0 0 .8rem;flex-wrap:wrap}.pf-seg{font:600 .75rem var(--font-mono);letter-spacing:.04em;color:var(--muted);background:transparent;border:1px solid var(--line);border-radius:8px;padding:.4rem .7rem;cursor:pointer;transition:background .2s,color .2s,border-color .2s}.pf-seg:hover{color:var(--ink,#eef0fa)}.pf-seg[aria-pressed=true]{color:var(--ink,#eef0fa);background:rgba(255,255,255,.09);border-color:rgba(238,240,250,.55)}" +
    ".pf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.7rem}.pf-grid[hidden]{display:none}" +
    ".pf-card{display:flex;gap:.8rem;align-items:center;padding:.7rem .8rem;border-radius:16px;border:1px solid var(--line);background:rgba(255,255,255,.03);transition:border-color .2s,background .2s,transform .25s}.pf-card:hover{border-color:color-mix(in srgb,var(--c) 70%,transparent);background:color-mix(in srgb,var(--c) 8%,transparent);transform:translateY(-2px)}" +
    ".pf-fl{flex:0 0 auto;display:grid;place-items:center}.pf-svg{overflow:visible;transition:transform .5s cubic-bezier(.3,1.4,.5,1)}.pf-card:hover .pf-svg{transform:scale(1.14) rotate(10deg)}" +
    ".pf-ring{fill:none;stroke:rgba(170,180,230,.18);stroke-width:.8}.pf-pet{fill:var(--c);stroke:var(--c);stroke-width:1.2;stroke-opacity:.95}.pf-core{fill:rgba(255,255,255,.9)}.pf-ini{font:800 11px var(--font-display);fill:#0a0c18}" +
    ".pf-t{min-width:0}.pf-t b{display:block;font:800 1rem var(--font-display);letter-spacing:-.01em}.pf-t span{display:block;font:500 .7rem var(--font-mono);color:var(--muted);margin:.15rem 0 .4rem;letter-spacing:.04em}.pf-bar{display:block;height:4px;border-radius:3px;background:rgba(160,170,220,.16);overflow:hidden}.pf-bar u{display:block;height:100%;background:var(--c);border-radius:3px}.pf-t em{display:block;margin-top:.4rem;font-style:normal;font-size:.78rem;color:#9aa2c2;line-height:1.35}" +
    ".pf-note{margin:1rem 0 0;font-size:.8rem;color:#8d95b3}" +
    "@media(prefers-reduced-motion:no-preference){@keyframes pfpet{from{transform:scale(0)}}.pf-grid:not([hidden]) .pf-pet{transform-origin:0 0;animation:pfpet .7s cubic-bezier(.2,1.3,.4,1) backwards;animation-delay:calc(var(--i)*45ms)}}";
  document.head.appendChild(css);
  window.NeoProfiles = { panel: panel, flower: flower, COUNTRIES: COUNTRIES, AXIS_ORDER: AXIS_ORDER };
})();
