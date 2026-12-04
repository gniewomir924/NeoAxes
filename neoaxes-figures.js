/* NeoAxes figures: each historical figure placed on the eight axes by their own documented positions, not by their tradition.
   Order: ECON, CULT, LIB, NAT, ECOL, INST, TECH, FORCE. Each value runs -1..+1; negative is the left pole of the axis
   (Market-led, Traditional, Liberty-first, Cosmopolitan, Growth-first, Institutionalist, Tech-cautious, Peace-first).
   These are the author's rough editorial placements from what each person argued or did over their career. They are
   reference points, not measurements, and people changed over time. Being placed near someone is a comparison of
   shapes, not an endorsement. Load after neoaxes-data.js, neoaxes-atlas.js and neoaxes-ideologies-more.js. */
(function (g) {
  "use strict";
  var V = {
    /* social democracy */
    "Eduard Bernstein": [0.55, 0.5, -0.3, -0.3, 0.1, -0.35, 0.3, -0.3],
    "Clement Attlee": [0.65, 0.35, -0.1, -0.1, 0.2, -0.5, 0.4, 0],
    "Willy Brandt": [0.55, 0.5, -0.2, -0.5, 0.4, -0.3, 0.1, -0.5],
    "Olof Palme": [0.65, 0.6, -0.3, -0.7, 0.3, -0.2, 0.1, -0.6],
    /* anarchist and libertarian-socialist */
    "Mikhail Bakunin": [0.85, 0.65, -0.95, -0.55, 0.1, 1, 0.1, 0.05],
    "Peter Kropotkin": [0.95, 0.6, -0.95, -0.6, 0.35, 0.85, 0.45, -0.2],
    "Emma Goldman": [0.9, 0.9, -1, -0.8, 0.1, 0.9, 0, -0.75],
    "Rosa Luxemburg": [0.95, 0.55, -0.7, -0.9, 0.1, 0.65, 0.2, -0.6],
    /* green */
    "Rachel Carson": [0.3, 0.4, -0.2, -0.3, 0.95, 0.1, -0.6, -0.3],
    "Petra Kelly": [0.55, 0.8, -0.6, -0.7, 0.95, 0.35, -0.5, -0.95],
    "Wangari Maathai": [0.35, 0.6, -0.45, -0.3, 0.95, 0.25, -0.35, -0.5],
    "E. F. Schumacher": [0.35, -0.05, -0.1, -0.15, 0.95, 0.05, -0.7, -0.5],
    /* liberal */
    "John Stuart Mill": [0.2, 0.85, -0.85, -0.4, 0.3, -0.2, 0.3, -0.1],
    "T. H. Green": [0.35, 0.4, -0.3, -0.2, 0.15, -0.5, 0.2, -0.2],
    "Franklin D. Roosevelt": [0.6, 0.2, 0.15, -0.1, 0.3, -0.5, 0.4, 0.45],
    "John Maynard Keynes": [0.45, 0.5, -0.2, -0.2, 0.1, -0.6, 0.4, 0],
    /* classical liberal and libertarian */
    "Adam Smith": [-0.45, 0.05, -0.35, -0.45, -0.1, -0.35, 0.35, 0.15],
    "Richard Cobden": [-0.75, 0.35, -0.55, -0.8, -0.05, -0.2, 0.45, -0.95],
    "Frédéric Bastiat": [-0.85, 0.15, -0.65, -0.45, -0.1, -0.1, 0.35, -0.4],
    "Friedrich Hayek": [-0.7, -0.1, -0.4, -0.2, -0.2, -0.3, 0.4, 0.1],
    "Ludwig von Mises": [-0.9, 0, -0.7, -0.2, -0.3, -0.2, 0.5, -0.1],
    "Murray Rothbard": [-1, -0.1, -1, 0, -0.5, 0.8, 0.5, -0.5],
    "Robert Nozick": [-0.8, 0.2, -0.85, -0.2, -0.3, -0.1, 0.5, -0.05],
    "Albert Jay Nock": [-0.85, -0.15, -0.9, -0.1, -0.1, 0.1, -0.3, -0.55],
    /* conservative */
    "Edmund Burke": [-0.3, -0.5, 0.3, 0.1, -0.1, -0.7, -0.1, 0.2],
    "Benjamin Disraeli": [0.1, -0.4, 0.3, 0.6, -0.05, -0.5, 0.3, 0.55],
    "Michael Oakeshott": [-0.25, -0.5, 0.05, 0.05, -0.05, -0.55, -0.2, 0.1],
    "Russell Kirk": [-0.3, -0.85, 0.4, 0.5, 0.2, -0.2, -0.5, 0.3],
    /* communitarian */
    "Pope Leo XIII": [0.25, -0.75, 0.45, 0.05, 0.05, -0.8, -0.3, 0.1],
    "G. K. Chesterton": [0.35, -0.8, 0.15, 0, 0.15, 0.1, -0.5, 0],
    "Dorothy Day": [0.6, -0.3, -0.6, -0.6, 0.3, 0.5, -0.5, -0.95],
    "Amitai Etzioni": [0.2, -0.15, 0.35, 0, 0.15, -0.5, 0, 0],
    /* national conservative */
    "Charles de Gaulle": [0.35, -0.5, 0.55, 0.85, 0.05, -0.15, 0.5, 0.6],
    "Theodore Roosevelt": [0.25, -0.15, 0.2, 0.65, 0.55, 0.1, 0.3, 0.8],
    "Alexander Hamilton": [0.3, -0.3, 0.5, 0.65, -0.3, -0.6, 0.5, 0.5],
    /* populist */
    "Andrew Jackson": [-0.45, -0.5, 0.35, 0.7, -0.4, 0.85, 0.1, 0.7],
    "Pierre Poujade": [-0.5, -0.5, 0.25, 0.8, -0.3, 0.9, -0.3, 0.2],
    "Pim Fortuyn": [-0.05, 0.3, 0.45, 0.7, -0.2, 0.7, 0, 0.3],
    "William Jennings Bryan": [0.55, -0.5, -0.05, 0.2, -0.05, 0.7, -0.3, -0.55],
    "Huey Long": [0.85, -0.1, 0.5, 0.35, -0.05, 0.8, 0, 0.2],
    "Eva Perón": [0.75, 0.2, 0.4, 0.6, 0, 0.75, 0.15, 0.1],
    /* statist and technocratic */
    "Jean-Baptiste Colbert": [0.8, -0.45, 0.85, 0.6, -0.2, -0.6, 0.4, 0.6],
    "Otto von Bismarck": [0.55, -0.5, 0.7, 0.8, -0.1, -0.5, 0.4, 0.85],
    "Henri de Saint-Simon": [0.5, 0.1, 0.5, -0.4, 0, -0.8, 1, -0.1],
    "Jean Monnet": [0.3, 0.3, 0.15, -0.8, 0, -0.8, 0.6, -0.3],
    "Sidney and Beatrice Webb": [0.85, 0.1, 0.5, -0.2, 0.1, -0.6, 0.6, 0.2],
    /* centrist and Christian democrat */
    "Dwight D. Eisenhower": [0.1, -0.1, 0.15, 0.1, 0.05, -0.45, 0.3, 0.5],
    "Robert Peel": [-0.35, -0.1, 0.1, -0.15, -0.2, -0.55, 0.45, 0.3],
    "Konrad Adenauer": [0.25, -0.45, 0.25, -0.4, 0, -0.65, 0.2, 0.4],
    "Alcide De Gasperi": [0.3, -0.4, 0.15, -0.5, 0, -0.65, 0.1, 0.1],
    "Robert Schuman": [0.2, -0.45, 0.1, -0.75, 0, -0.75, 0.1, -0.1],
    "Ludwig Erhard": [-0.4, -0.2, 0, -0.2, 0, -0.55, 0.4, 0],
    /* eco-socialist */
    "William Morris": [0.9, 0.3, -0.55, -0.4, 0.75, 0.6, -0.6, -0.4],
    "André Gorz": [0.75, 0.7, -0.4, -0.6, 0.95, 0.5, -0.3, -0.5],
    "Barry Commoner": [0.5, 0.4, -0.2, -0.3, 1, 0.2, -0.4, -0.5],
    "Murray Bookchin": [0.85, 0.7, -0.95, -0.65, 1, 0.85, -0.2, -0.7],
    /* neoliberal, fusionist, paleo */
    "Milton Friedman": [-0.75, 0.2, -0.55, -0.5, -0.3, -0.25, 0.6, 0.1],
    "Margaret Thatcher": [-0.7, -0.3, 0.35, 0.45, -0.2, 0, 0.45, 0.65],
    "Ronald Reagan": [-0.65, -0.45, 0.2, 0.3, -0.5, -0.05, 0.45, 0.85],
    "Robert A. Taft": [-0.5, -0.5, 0.15, 0.7, -0.3, -0.3, 0, -0.4],
    "Garet Garrett": [-0.75, -0.6, 0.15, 0.8, -0.3, 0.6, -0.1, -0.3],
    /* civic nationalist, radical democrat */
    "Giuseppe Mazzini": [0.2, 0.5, -0.4, 0.3, 0, 0.6, 0.2, 0.3],
    "Abraham Lincoln": [0.3, 0.3, 0.15, 0.45, -0.1, -0.3, 0.55, 0.55],
    "Ernest Renan": [0, 0.05, 0, 0.4, 0, -0.4, 0.3, 0.1],
    "Jean-Jacques Rousseau": [0.5, 0.1, 0, 0.2, 0.4, 0.5, -0.5, -0.3],
    "Thomas Paine": [0.4, 0.6, -0.8, -0.6, 0, 0.65, 0.3, -0.3],
    "Hannah Arendt": [0.1, 0.3, -0.5, -0.3, 0.1, 0.1, -0.3, -0.3],
    "John Dewey": [0.45, 0.65, -0.45, -0.3, 0.1, -0.2, 0.4, 0],
    /* Marxist-Leninist, Trotskyist, Maoist, left communist */
    "Vladimir Lenin": [1, 0.2, 0.85, -0.2, -0.05, 0.8, 0.8, 0.7],
    "Joseph Stalin": [1, -0.3, 1, 0.6, -0.4, 0.55, 0.9, 1],
    "Ho Chi Minh": [0.9, 0, 0.65, 0.6, 0, 0.8, 0.3, 0.6],
    "Fidel Castro": [0.95, 0, 0.85, 0.65, 0, 0.8, 0.4, 0.6],
    "Leon Trotsky": [0.95, 0.55, 0.3, -0.85, 0, 0.85, 0.7, 0.3],
    "James P. Cannon": [0.9, 0.35, -0.05, -0.8, 0.15, 0.85, 0.4, 0],
    "Ernest Mandel": [0.85, 0.6, -0.4, -0.85, 0.3, 0.75, 0.4, -0.3],
    "Mao Zedong": [1, 0, 0.85, 0.35, 0, 0.95, 0.3, 0.9],
    "Charu Mazumdar": [0.95, 0.2, 0.4, 0.1, 0, 0.95, 0.1, 0.85],
    "José María Sison": [0.95, 0.2, 0.4, 0.4, 0.1, 0.9, 0.2, 0.75],
    "Amadeo Bordiga": [0.95, 0.35, 0.1, -0.85, 0.1, 0.85, 0.2, 0.4],
    "Anton Pannekoek": [0.9, 0.55, -0.8, -0.8, 0.2, 0.9, 0.3, -0.3],
    "Paul Mattick": [0.9, 0.5, -0.75, -0.8, 0.2, 0.9, 0.2, -0.4],
    /* anarcho-communist, democratic socialist */
    "Errico Malatesta": [1, 0.55, -1, -0.65, 0.2, 0.95, 0.2, -0.2],
    "Lucy Parsons": [0.95, 0.35, -0.95, -0.5, 0.1, 0.95, 0.2, -0.4],
    "Eugene V. Debs": [0.85, 0.5, -0.5, -0.7, 0.1, 0.2, 0.3, -0.9],
    "Salvador Allende": [0.85, 0.55, -0.5, -0.3, 0.2, -0.2, 0.3, -0.4],
    "Michael Harrington": [0.75, 0.65, -0.4, -0.5, 0.3, -0.1, 0.3, -0.4],
    /* Paetelian, Nazi-Maoist, Fiumanist */
    "Karl Otto Paetel": [0.85, -0.1, 0.4, 0.75, 0.2, 0.9, 0.1, 0.4],
    "Richard Scheringer": [0.9, -0.1, 0.6, 0.6, 0, 0.9, 0.2, 0.5],
    "Franco Freda": [0.85, -0.85, 0.9, 0.95, -0.1, 0.95, -0.1, 0.9],
    "Jean Thiriart": [0.8, -0.5, 0.8, 0.95, -0.1, 0.9, 0.3, 0.9],
    "Luc Michel": [0.8, -0.5, 0.85, 0.9, -0.1, 0.85, 0.2, 0.85],
    "Gabriele D'Annunzio": [0.4, 0.1, 0.4, 0.95, 0, 0.85, 0.6, 0.95],
    "Alceste De Ambris": [0.65, 0.4, 0.1, 0.7, 0, 0.7, 0.4, 0.5],
    "Guido Keller": [0.2, 0.5, -0.1, 0.8, 0.3, 0.9, 0.6, 0.8],
    /* national syndicalist, Falangist, Strasserist, national Bolshevik, integralist */
    "Georges Valois": [0.55, -0.05, 0.65, 0.85, -0.1, 0.8, 0.3, 0.8],
    "Hubert Lagardelle": [0.65, 0, 0.55, 0.5, 0, 0.6, 0.3, 0.4],
    "Ramiro Ledesma Ramos": [0.55, -0.6, 0.85, 0.95, -0.2, 0.95, 0.3, 0.9],
    "José Antonio Primo de Rivera": [0.55, -0.85, 0.85, 0.9, -0.1, 0.8, 0.1, 0.85],
    "Onésimo Redondo": [0.5, -0.95, 0.85, 0.95, -0.1, 0.9, -0.1, 0.9],
    "Gregor Strasser": [0.85, -0.7, 0.8, 0.95, -0.1, 0.8, 0.1, 0.85],
    "Otto Strasser": [0.85, -0.75, 0.75, 0.95, -0.1, 0.9, 0.1, 0.85],
    "Ernst Niekisch": [0.9, -0.2, 0.7, 0.9, -0.1, 0.9, 0.1, 0.7],
    "Eduard Limonov": [0.8, 0.1, 0.7, 0.95, -0.1, 1, 0.2, 0.9],
    "Aleksandr Dugin": [0.65, -0.9, 0.75, 0.9, -0.2, 0.6, -0.3, 0.95],
    "Plínio Salgado": [0.4, -0.9, 0.9, 0.85, -0.1, 0.7, -0.3, 0.6],
    "António Sardinha": [0.25, -0.95, 0.85, 0.85, -0.2, 0.6, -0.4, 0.6],
    "Miguel Reale": [0.4, -0.65, 0.75, 0.65, -0.1, 0.4, 0, 0.6],
    /* Peronist and fascist */
    "Juan Perón": [0.65, -0.35, 0.65, 0.7, -0.1, 0.55, 0.4, 0.55],
    "Benito Mussolini": [0.6, -0.55, 1, 1, -0.2, 0.9, 0.6, 1],
    "Giovanni Gentile": [0.55, -0.6, 0.95, 0.95, -0.1, 0.6, 0.3, 0.8],
    "Robert Michels": [0.4, -0.1, 0.55, 0.7, 0, 0.3, 0.2, 0.6],
    "Jan Mosdorf": [0.5, -0.85, 0.85, 0.95, -0.1, 0.8, -0.1, 0.7],
    "Bolesław Piasecki": [0.65, -0.8, 0.85, 0.95, -0.1, 0.6, 0, 0.65],
    /* Ba'athist, Nasserist, Legionary, Eurasianist */
    "Michel Aflaq": [0.6, -0.1, 0.6, 0.85, 0, 0.5, 0.3, 0.5],
    "Salah al-Din al-Bitar": [0.55, 0, 0.5, 0.8, 0, 0.4, 0.3, 0.4],
    "Zaki al-Arsuzi": [0.55, -0.3, 0.6, 0.9, 0, 0.55, 0.2, 0.6],
    "Gamal Abdel Nasser": [0.8, -0.1, 0.9, 0.8, -0.1, 0.45, 0.5, 0.75],
    "Mohamed Hassanein Heikal": [0.6, 0.1, 0.4, 0.7, 0, 0.2, 0.3, 0.4],
    "Corneliu Zelea Codreanu": [0.2, -0.95, 0.85, 1, -0.1, 0.95, -0.4, 0.9],
    "Horia Sima": [0.25, -0.9, 0.9, 1, -0.1, 0.9, -0.3, 0.9],
    "Nikolai Trubetzkoy": [0.1, -0.85, 0.4, 0.65, -0.1, 0.5, -0.2, 0.3],
    "Lev Gumilev": [0.2, -0.7, 0.35, 0.6, 0.05, 0.3, -0.2, 0.4],
    /* solidarist, conservative revolution, Kemalist */
    "Pope Pius XI (Quadragesimo Anno)": [0.4, -0.8, 0.45, 0.05, 0.05, -0.7, -0.2, 0],
    "António de Oliveira Salazar": [0.35, -0.95, 0.95, 0.8, -0.1, -0.2, -0.3, 0.7],
    "Engelbert Dollfuss": [0.45, -0.8, 0.85, 0.7, 0, -0.1, -0.1, 0.55],
    "Othmar Spann": [0.3, -0.9, 0.8, 0.8, 0, 0.4, -0.2, 0.5],
    "Oswald Spengler": [0.4, -0.85, 0.75, 0.85, 0, 0.7, -0.3, 0.8],
    "Ernst Jünger": [0.2, -0.8, 0.6, 0.8, 0, 0.7, 0.5, 0.8],
    "Arthur Moeller van den Bruck": [0.4, -0.85, 0.8, 0.95, -0.1, 0.8, 0, 0.8],
    "Carl Schmitt": [0.3, -0.7, 0.9, 0.85, -0.1, 0.5, 0.1, 0.8],
    "Mustafa Kemal Atatürk": [0.55, 0.6, 0.85, 0.9, 0, 0.2, 0.65, 0.6],
    "İsmet İnönü": [0.55, 0.4, 0.8, 0.85, 0, 0.1, 0.5, 0.5],
    "Ziya Gökalp": [0.4, 0.1, 0.6, 0.95, -0.1, 0.3, 0.4, 0.5],
    /* national anarchist, national Catholic, identitarian, Gaullist */
    "Troy Southgate": [0, -0.6, -0.5, 0.9, 0.3, 0.9, -0.3, 0.3],
    "Francisco Franco": [0.45, -0.95, 1, 0.9, -0.2, -0.3, -0.2, 0.9],
    "Ramiro de Maeztu": [0.3, -0.95, 0.8, 0.85, 0, 0, -0.3, 0.7],
    "Marcelino Menéndez Pelayo": [0, -0.95, 0.7, 0.85, 0, -0.5, -0.4, 0.5],
    "Alain de Benoist": [0.3, -0.6, 0.2, 0.9, 0.6, 0.7, -0.3, 0.3],
    "Guillaume Faye": [0.2, -0.7, 0.6, 0.95, 0.4, 0.8, 0.4, 0.7],
    "Dominique Venner": [0.1, -0.85, 0.6, 0.95, 0.5, 0.9, -0.2, 0.6],
    "Georges Pompidou": [0.3, -0.2, 0.3, 0.5, 0, -0.4, 0.6, 0.5],
    "Jacques Chaban-Delmas": [0.3, -0.1, 0.2, 0.4, 0, -0.3, 0.4, 0.4],
    /* Eurocommunist, market socialist, mutualist, Georgist, confederalist */
    "Enrico Berlinguer": [0.85, 0.5, -0.35, -0.4, 0.3, 0.1, 0.3, -0.3],
    "Santiago Carrillo": [0.85, 0.55, -0.3, -0.4, 0.2, 0.1, 0.3, -0.2],
    "Georges Marchais": [0.85, 0.2, 0.1, 0.3, 0, 0.3, 0.3, 0.1],
    "Oskar Lange": [0.6, 0.4, 0.2, -0.3, 0, -0.2, 0.6, 0],
    "Branko Horvat": [0.65, 0.4, -0.3, -0.4, 0.2, 0.1, 0.2, -0.3],
    "John Roemer": [0.55, 0.6, -0.4, -0.5, 0.4, -0.1, 0.3, -0.3],
    "David Schweickart": [0.5, 0.6, -0.4, -0.5, 0.3, 0.1, 0.2, -0.4],
    "Pierre-Joseph Proudhon": [0.3, -0.5, -0.9, -0.3, 0, 0.7, -0.1, -0.2],
    "Benjamin Tucker": [0, 0.2, -1, -0.4, 0, 0.6, 0.1, -0.4],
    "Josiah Warren": [0.15, 0.3, -1, -0.3, 0, 0.5, 0.1, -0.3],
    "Kevin Carson": [0.6, 0.6, -0.9, -0.5, 0.5, 0.8, 0.4, -0.6],
    "Henry George": [0.3, 0.45, -0.4, -0.5, 0.5, 0.1, 0.3, -0.2],
    "Tom L. Johnson": [0.4, 0.35, -0.25, -0.3, 0.2, 0.3, 0.3, -0.1],
    "Lizzie Magie": [0.3, 0.7, -0.3, -0.3, 0.4, 0.2, 0.2, -0.2],
    "Abdullah Öcalan": [0.75, 0.8, -0.5, -0.5, 0.85, 0.7, 0, 0.2],
    /* guild socialist, syndicalist, Luxemburgist */
    "G. D. H. Cole": [0.75, 0.35, -0.55, -0.3, 0.1, 0.2, 0.2, -0.3],
    "A. R. Orage": [0.55, 0, -0.2, -0.1, 0.1, 0.5, 0, -0.1],
    "S. G. Hobson": [0.7, 0.3, -0.5, -0.2, 0.1, 0.2, 0.2, -0.1],
    "Georges Sorel": [0.6, -0.3, 0.3, 0.3, 0, 0.9, 0.2, 0.6],
    "Fernand Pelloutier": [0.9, 0.5, -0.8, -0.7, 0, 0.8, 0.2, -0.3],
    "Rudolf Rocker": [0.9, 0.6, -0.9, -0.7, 0.1, 0.85, 0.2, -0.4],
    "Big Bill Haywood": [0.95, 0.4, -0.6, -0.7, 0, 0.95, 0.3, -0.1],
    "Karl Liebknecht": [0.9, 0.4, -0.4, -0.9, 0, 0.85, 0.3, -0.7],
    "Clara Zetkin": [0.9, 0.7, -0.3, -0.9, 0.1, 0.7, 0.2, -0.6],
    "Leo Jogiches": [0.9, 0.4, -0.3, -0.8, 0, 0.8, 0.2, -0.2],
    /* Stalinist, Titoist, African socialist, Chavista */
    "Vyacheslav Molotov": [0.95, -0.4, 0.95, 0.6, -0.2, 0.3, 0.7, 0.85],
    "Lazar Kaganovich": [0.98, -0.3, 1, 0.4, -0.2, 0.3, 0.8, 0.9],
    "Josip Broz Tito": [0.65, -0.1, 0.7, 0.1, 0, -0.05, 0.5, 0.3],
    "Edvard Kardelj": [0.65, 0.05, 0.55, 0.05, 0, 0, 0.5, 0.25],
    "Milovan Đilas": [0.6, 0.6, -0.55, -0.3, 0.1, 0.6, 0.2, -0.2],
    "Julius Nyerere": [0.8, -0.05, 0.45, 0.3, 0.2, 0.1, 0.1, 0.05],
    "Kwame Nkrumah": [0.85, 0.05, 0.6, 0.5, 0, 0.4, 0.5, 0.3],
    "Amílcar Cabral": [0.8, 0.1, 0.4, 0.4, 0.1, 0.8, 0.2, 0.5],
    "Thomas Sankara": [0.85, 0.5, 0.5, 0.5, 0.6, 0.7, 0.2, 0.4],
    "Hugo Chávez": [0.9, 0.1, 0.6, 0.7, -0.3, 0.8, 0, 0.3],
    "Evo Morales": [0.8, 0.3, 0.4, 0.6, 0.5, 0.6, 0, 0],
    "Rafael Correa": [0.75, 0, 0.6, 0.6, -0.1, 0.4, 0.3, 0.1],
    /* eco-anarchist, anarcho-pacifist */
    "Élisée Reclus": [0.9, 0.55, -0.95, -0.6, 0.95, 0.85, 0.1, -0.6],
    "Colin Ward": [0.7, 0.5, -0.85, -0.3, 0.7, 0.6, 0, -0.7],
    "Leo Tolstoy": [0.55, -0.3, -1, -0.7, 0.5, 0.8, -0.8, -1],
    "Adin Ballou": [0.5, 0.3, -1, -0.6, 0.3, 0.75, -0.2, -1],
    /* neoconservative, fusionist, ordoliberal, Objectivist and anarcho-capitalist */
    "Irving Kristol": [-0.4, -0.55, 0.3, 0.3, -0.5, -0.3, 0.5, 0.8],
    "Norman Podhoretz": [-0.5, -0.6, 0.35, 0.4, -0.6, -0.3, 0.4, 0.9],
    "Paul Wolfowitz": [-0.5, -0.2, 0.25, 0.1, -0.6, -0.2, 0.6, 0.95],
    "Robert Kagan": [-0.35, -0.1, 0.2, 0, -0.5, -0.3, 0.3, 0.95],
    "Frank Meyer": [-0.8, -0.6, -0.5, 0.3, -0.4, -0.1, 0.2, 0.9],
    "William F. Buckley Jr.": [-0.65, -0.75, 0.25, 0.4, -0.4, -0.2, 0.3, 0.85],
    "Barry Goldwater": [-0.8, -0.3, -0.4, 0.4, -0.4, 0.1, 0.3, 0.8],
    "Walter Eucken": [-0.15, 0.1, 0.1, -0.2, 0.1, -0.7, 0.2, 0],
    "Wilhelm Röpke": [-0.4, -0.5, -0.1, -0.3, 0.3, -0.6, -0.2, 0.2],
    "Alexander Rüstow": [-0.15, 0, 0.1, -0.3, 0.1, -0.5, 0.1, 0],
    "Ayn Rand": [-1, 0, -0.85, -0.2, -0.7, 0.2, 0.9, 0.3],
    "Leonard Peikoff": [-1, 0, -0.8, -0.3, -0.7, 0.3, 0.8, 0.5],
    "David D. Friedman": [-1, 0.3, -1, -0.4, -0.2, 0.6, 0.8, -0.3],
    "Hans-Hermann Hoppe": [-1, -0.8, -0.4, 0.3, -0.4, 0.8, 0.2, -0.3],
    /* monarchist, traditionalist, neoreactionary, religious right */
    "Joseph de Maistre": [-0.2, -0.95, 0.85, 0.6, -0.1, -0.5, -0.5, 0.55],
    "Louis de Bonald": [-0.2, -0.95, 0.8, 0.6, 0, -0.5, -0.4, 0.3],
    "Klemens von Metternich": [-0.2, -0.85, 0.95, 0.2, -0.1, -0.7, -0.4, 0.7],
    "Otto von Habsburg": [-0.2, -0.6, 0.2, -0.5, 0.1, -0.5, 0, -0.3],
    "René Guénon": [0, -1, 0.7, 0, 0.4, 0.3, -1, 0.3],
    "Julius Evola": [0, -1, 0.9, 0.6, 0, 0.5, -0.9, 0.8],
    "Frithjof Schuon": [-0.1, -0.95, 0.4, -0.1, 0.4, 0, -0.9, 0],
    "Curtis Yarvin": [-0.7, -0.8, 0.8, 0.3, -0.4, 0.8, 0.8, 0.5],
    "Nick Land": [-0.6, -0.5, 0.5, 0, -0.6, 0.6, 1, 0.4],
    "Jerry Falwell": [-0.4, -0.95, 0.55, 0.5, -0.5, 0.2, -0.2, 0.7],
    "Phyllis Schlafly": [-0.4, -1, 0.6, 0.6, -0.4, 0.3, -0.1, 0.9],
    "James Dobson": [-0.3, -0.95, 0.6, 0.4, -0.3, 0.2, -0.2, 0.5],
    "Francis Schaeffer": [-0.3, -0.9, 0.4, 0.3, -0.1, 0.3, -0.3, 0.4],
    /* Bonapartist, effective accelerationist, authoritarian and liberal conservative, paleolibertarian */
    "Napoleon Bonaparte": [0.45, -0.3, 0.9, 0.75, -0.1, 0.1, 0.6, 0.95],
    "Napoleon III": [0.45, -0.3, 0.8, 0.6, 0, 0, 0.7, 0.7],
    "Marc Andreessen": [-0.75, 0.1, -0.5, 0, -0.7, 0.6, 1, 0.3],
    "Peter Thiel": [-0.6, -0.2, -0.2, 0.3, -0.6, 0.7, 0.95, 0.5],
    "Guillaume Verdon": [-0.65, 0.1, -0.6, -0.1, -0.6, 0.6, 1, 0.2],
    "Augusto Pinochet": [-0.6, -0.85, 1, 0.8, -0.4, -0.3, 0.3, 1],
    "Park Chung-hee": [0.4, -0.5, 0.95, 0.85, -0.2, 0, 0.8, 0.9],
    "Alexis de Tocqueville": [-0.25, -0.3, -0.35, 0.05, 0, -0.7, 0.1, 0.25],
    "Raymond Aron": [-0.3, 0, -0.1, 0, 0, -0.7, 0.4, 0.4],
    "Lew Rockwell": [-0.9, -0.8, -0.4, 0.6, -0.6, 0.8, 0, -0.6],
    "Ron Paul": [-0.9, -0.5, -0.6, 0.5, -0.4, 0.6, 0.2, -0.7]
  };
  var AX = ["ECON", "CULT", "LIB", "NAT", "ECOL", "INST", "TECH", "FORCE"];

  /** Every figure listed on any tradition, with the traditions that list them. */
  function roster() {
    var by = {}, T = g.TRAD || {};
    Object.keys(T).forEach(function (id) { (T[id].f || []).forEach(function (n) { (by[n] = by[n] || []).push(id); }); });
    return by;
  }
  /** The model's prototype list for figures: their own vector, or their tradition's if they have none yet. */
  function prototypes() {
    var M = g.MODEL, by = roster(), P = {}; M.prototypes.forEach(function (p) { P[p.id] = p; });
    return Object.keys(by).map(function (n) { return { id: "fig:" + n, name: n, desc: "", v: V[n] || P[by[n][0]].v, own: !!V[n], via: by[n] }; });
  }
  /** Ranked figures for a result: [{ name, closeness, via, own }]. Uses the same distance as the traditions. */
  function match(S, res) {
    var M = g.MODEL, ps = prototypes(), by = {}; ps.forEach(function (p) { by[p.id] = p; });
    return S.match({ axes: M.axes, scoring: M.scoring, prototypes: ps }, res).map(function (m) { var p = by[m.id]; return { name: p.name, id: m.id, closeness: m.closeness, gaps: m.gaps, via: p.via, own: p.own, v: p.v }; });
  }
  /** Plain-language comparison: where you and the figure agree most and differ most. */
  function compare(res, v) {
    var M = g.MODEL, rows = [];
    res.axes.forEach(function (a, i) { if (a.score !== null) rows.push({ i: i, name: M.axes[i].name, gap: Math.abs(a.score - v[i]) }); });
    rows.sort(function (x, y) { return x.gap - y.gap; });
    return { agree: rows.slice(0, 2).map(function (r) { return r.name; }), differ: rows.slice(-1).map(function (r) { return r.name; }) };
  }
  g.NeoFigures = { V: V, AX: AX, prototypes: prototypes, match: match, compare: compare };
})(window);
