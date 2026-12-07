FILE = "critics-choice-awards-2027-nominations.html"
TITLE = "The Odyssey breaks the Critics Choice record with 19 nominations"
TAG = "The Wrap"
H1 = "The Odyssey breaks the Critics Choice record with 19 nominations"
DEK = "Matt Damon and Anne Hathaway are in, East of Eden and The Diplomat lead TV, and two nominees have roots in Ghana and Nigeria. The winners are named on 3 January."
META = "The Wrap · Global · 7 Dec 2026 · 4 min read"
LEAD = ("img/wr-cca-odyssey-cast.jpg", "Tom Holland, Matt Damon and Anne Hathaway at the New York premiere of The Odyssey", "@galafr / Instagram")


def noms(rows):
    li = "".join('<li><span class="t">%s</span><span class="a">%s</span></li>' % (t, a) for t, a in rows)
    return ("raw", '<ul class="noms">%s</ul>' % li)


BODY = [
("p", "The Critics Choice Association announced the nominees for the 32nd Critics Choice Awards on Friday, 4 December, and Christopher Nolan’s <em>The Odyssey</em> came out of it with 19. No film has ever had more. The record used to belong to <em>Barbie</em>, which got 18 for the 2024 show."),
("p", "Those 19 cover Best Picture, Best Director, Best Adapted Screenplay and nearly every craft category, from editing to stunts. Nolan is personally nominated three times: for directing, for the screenplay, and for Best Song, as a co-writer of “When I’m Home” with James Blake and Ludwig Göransson, among others. Göransson is also up for the film’s score."),
("p", "<em>Dune: Part Three</em> and <em>La Bola Negra</em> are next with 11 each, followed by <em>Project Hail Mary</em> with nine. On the TV side, Netflix’s <em>East of Eden</em> and <em>The Diplomat</em> lead with six nominations each, and <em>The Pitt</em> and <em>Love Story: John F. Kennedy Jr. &amp; Carolyn Bessette</em> have five."),
("p", "Netflix has more TV nominations than anyone, with 35. On film, A24 leads with 21, just ahead of Universal, the studio behind <em>The Odyssey</em>, with 20."),

("h2", "Film", "Best ", "Picture"),
noms([("Dune: Part Three", ""), ("Elsinore", ""), ("I Play Rocky", ""), ("The Invite", ""), ("La Bola Negra", ""),
      ("The Odyssey", ""), ("Possible Love", ""), ("Project Hail Mary", ""), ("Wild Horse Nine", ""),
      ("You Can See Everything", "")]),

("h2", "Film", "Best ", "Director"),
noms([("La Bola Negra", "Javier Calvo &amp; Javier Ambrossi"), ("You Can See Everything", "Nathan Fielder &amp; Lance Oppenheim"),
      ("Wild Horse Nine", "Martin McDonagh"), ("The Odyssey", "Christopher Nolan"),
      ("Dune: Part Three", "Denis Villeneuve"), ("The Invite", "Olivia Wilde")]),

("h2", "Film", "Best ", "Actor"),
noms([("The Odyssey", "Matt Damon"), ("Project Hail Mary", "Ryan Gosling"), ("I Play Rocky", "Anthony Ippolito"),
      ("Wild Horse Nine", "John Malkovich"), ("Elsinore", "Andrew Scott"),
      ("The Only Living Pickpocket in New York", "John Turturro")]),

("h2", "Film", "Best ", "Actress"),
noms([("Disclosure Day", "Emily Blunt"), ("Rose", "Sandra Hüller"), ("Possible Love", "Jeon Do-yeon"),
      ("The Debut", "Julianne Moore"), ("Obsession", "Inde Navarrette"), ("The Invite", "Olivia Wilde")]),
("p", "<em>The Invite</em> has six nominations in all, and Olivia Wilde is in two of the biggest races, as its director and as its lead actress."),

("h2", "Film", "Best Supporting ", "Actor"),
noms([("Artificial", "Andrew Garfield"), ("The Debut", "Paul Giamatti"), ("La Bola Negra", "Guitarricadelafuente"),
      ("The Odyssey", "John Leguizamo"), ("The Odyssey", "Robert Pattinson"), ("Wild Horse Nine", "Sam Rockwell")]),

("h2", "Film", "Best Supporting ", "Actress"),
noms([("The Invite", "Penélope Cruz"), ("The Odyssey", "Anne Hathaway"), ("The Odyssey", "Samantha Morton"),
      ("All of a Sudden", "Tao Okamoto"), ("Mouse", "Sophie Okonedo"), ("You Can See Everything", "Amanda Seyfried")]),

("h2", "Africa", "The nominees with ", "African roots"),
("p", "Sophie Okonedo’s nomination for <em>Mouse</em> is one to watch from here. The London-born actor’s father, Henry Okonedo, was Nigerian, and she has been up for an Oscar before, for playing Tatiana Rusesabagina in <em>Hotel Rwanda</em>. In <em>Mouse</em>, a coming-of-age drama, she plays Helen."),
("p", "On the TV side, Ato Essandoh is up for Best Supporting Actor in a Drama Series for <em>The Diplomat</em>. He was born in New York to Ghanaian parents and went to Cornell University before he turned to acting."),

("h2", "Music", "Best ", "Song"),
noms([("“Your God Is Sleeping” (Behemoth!)", "Lukas Frank"),
      ("“This City May Have Chewed Me Up (But It Hasn’t Spit Me Out)” (The Debut)", "Jesse Eisenberg"),
      ("“La Nieve” (La Bola Negra)", "Guitarricadelafuente, Raül Refree"),
      ("“When I’m Home” (The Odyssey)", "Christopher Nolan, James Blake, Ludwig Göransson and others"),
      ("“How to Write a Song Without You” (Power Ballad)", "Gary Clark, John Carney"),
      ("“I Knew It, I Knew You” (Toy Story 5)", "Taylor Swift, Jack Antonoff")]),
("p", "Taylor Swift’s song for <em>Toy Story 5</em> is also nominated for Song of the Year at February’s Grammys."),

("h2", "Television", "Best ", "Drama Series"),
noms([("Cupertino", ""), ("Dark Winds", ""), ("The Diplomat", ""), ("Furious", ""), ("The Gilded Age", ""),
      ("Lanterns", ""), ("Paradise", ""), ("The Pitt", "")]),

("h2", "Television", "Best ", "Comedy Series"),
noms([("Adults", ""), ("The Comeback", ""), ("The Fall and Rise of Reggie Dinkins", ""), ("Ghosts", ""), ("Hacks", ""),
      ("Margo’s Got Money Troubles", ""), ("Shrinking", ""), ("Widow’s Bay", "")]),

("h2", "Television", "Best ", "Limited Series"),
noms([("Bait", ""), ("Blade Runner 2099", ""), ("DTF St. Louis", ""), ("East of Eden", ""), ("Half Man", ""),
      ("Love Story: John F. Kennedy Jr. &amp; Carolyn Bessette", ""), ("The Murder of JonBenét Ramsey", ""),
      ("The Other Bennet Sister", "")]),

("h2", "Television", "The lead ", "acting races"),
noms([("Drama actor", "Jaalen Best, Sterling K. Brown, Mike Colter, Stephen Graham, Rufus Sewell, Noah Wyle"),
      ("Drama actress", "Zazie Beetz, Carrie Coon, Chase Infiniti, Michelle Pfeiffer, Emmy Rossum, Keri Russell"),
      ("Comedy actor", "Zach Braff, David Alan Grier, Tracy Morgan, Matthew Rhys, Jason Segel, Jason Sudeikis"),
      ("Comedy actress", "Quinta Brunson, Elle Fanning, Kate Hudson, Lisa Kudrow, Carrie Preston, Jean Smart"),
      ("Limited series or TV movie, actor", "Christopher Abbott, Riz Ahmed, Jason Bateman, Richard Gadd, Paul Anthony Kelly, Will Sharpe"),
      ("Limited series or TV movie, actress", "Meghann Fahy, Sally Field, Julia Garner, Camila Morrone, Sarah Pidgeon, Florence Pugh")]),

("h2", "The show", "When the ", "winners are named"),
("p", "The 32nd Critics Choice Awards take place on Sunday, 3 January 2027, at the Barker Hangar in Santa Monica, California. It airs live on E! and USA Network from 7pm to 10pm Eastern time, which is 3am to 6am on Monday, 4 January, in Kenya."),
("p", "<em>Abbott Elementary</em>’s Janelle James is hosting, and she is nominated herself, for her stand-up special <em>How Romantic</em>. Last year’s show crowned <em>One Battle After Another</em> Best Picture. This time the question is whether anything can stop <em>The Odyssey</em>."),
("p", "The full list of nominees in every category is on <a href=\"https://www.criticschoice.com/nominations-announced-for-the-32nd-annual-critics-choice-awards-hosted-by-janelle-james/\" target=\"_blank\" rel=\"noopener\">criticschoice.com</a>."),
]

SOURCES = [
 ("Critics Choice Association: Nominations announced for the 32nd annual Critics Choice Awards", "https://www.criticschoice.com/nominations-announced-for-the-32nd-annual-critics-choice-awards-hosted-by-janelle-james/"),
 ("The Hollywood Reporter: 2027 Critics Choice nominations", "https://www.hollywoodreporter.com/news/general-news/2027-critics-choice-nominations-nominees-list-1236769582/"),
 ("IndieWire: The Odyssey leads 2027 Critics Choice nominations", "https://www.indiewire.com/awards/results/2027-critics-choice-awards-nominations-1235233131/"),
 ("Gold Derby: 2027 Critics Choice Awards nominations, complete list", "https://www.goldderby.com/film/2026/2027-critics-choice-awards-nominations-complete-list/"),
 ("Yahoo: The Odyssey breaks Barbie's Critics Choice nominations record", "https://www.yahoo.com/entertainment/movies/articles/odyssey-breaks-barbie-time-critics-190243106.html"),
 ("Awards Radar: Nominations announced for the 32nd Critics Choice Awards", "https://awardsradar.com/2026/12/04/nominations-announced-for-the-32nd-critics-choice-awards/"),
 ("Next Best Picture: The 2026 Critics Choice Award nominations", "https://nextbestpicture.com/the-2026-critics-choice-award-cca-nominations/"),
 ("AV Club: The Odyssey leads Critics Choice Awards nominations", "https://www.avclub.com/the-odyssey-leads-critics-choice-awards-nominations"),
 ("Rolling Out: Critics Choice Awards 2027, full list of nominees", "https://rollingout.com/2026/12/04/critics-choice-awards-2027-nominations/"),
 ("Wikipedia: 32nd Critics' Choice Awards", "https://en.wikipedia.org/wiki/32nd_Critics'_Choice_Awards"),
 ("Wikipedia: Sophie Okonedo", "https://en.wikipedia.org/wiki/Sophie_Okonedo"),
 ("Rotten Tomatoes: Sophie Okonedo", "https://www.rottentomatoes.com/celebrity/sophie_okonedo"),
 ("IMDb: Sophie Okonedo", "https://www.imdb.com/name/nm0645683"),
 ("The Hollywood Reporter: Mouse review", "https://www.hollywoodreporter.com/t/sophie-okonedo/"),
 ("Wikipedia: Ato Essandoh", "https://en.wikipedia.org/wiki/Ato_Essandoh"),
 ("Cornell alumni magazine: Ato Essandoh", "https://alumni.cornell.edu/cornellians/essandoh"),
 ("Variety: Critics Choice Awards 2026 winners", "https://variety.com/2026/film/news/critics-choice-awards-2026-winners-list-1236621119/"),
]
