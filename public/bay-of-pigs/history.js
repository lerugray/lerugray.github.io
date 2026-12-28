const designer="# From the designer\n\nI'm from New York. In 2007 three rescue workers from Ground Zero, whose insurers had refused to pay for their care, were treated in a hospital in Havana. Cuba is a tiny country that hasn't been a threat to the US since the sixties, and I'm ashamed of what my country is doing to its people. This game is for them.\n\nThe president who ordered the strike of December 28, 2026, is a convicted felon, and a jury in New York found him liable for sexual abuse. The Pig is a joke. That part isn't.\n\nRay Weiss\n"
const rulesPage=`
<h2>The last evening</h2>
<p>Brigade 2506 wins with the Girón airstrip and either Playa Larga or Playa Girón at the end of turn 12. The Cuban defenders win any other result. The strip stands for the prospect of flying in a government. Cubans fight on both sides.</p>
<h3>Your first order</h3>
<p>As Cuba, try sending the militia from Australia toward Pálpite. Or dig in on the beaches. As the Brigade, double click the men off Girón and attack the beach. Get the rest ashore by the end of the first morning.</p>
<p>Each turn mixes three commands apiece. Read the row from the left. Red C means Cuba and blue B the Brigade. A command lets one unit or stack act once. A gray corner marks spent troops until next turn. If you have nothing to do, pass.</p>
<p>Click an area to inspect. Select fresh counters on the left, or double click on the map for the whole stack. Choose a gold stop and confirm. You can cancel until you confirm. Green land belongs to Cuba. Navy ink spreads across Brigade ground. Control stays when you leave. A star marks a goal. Up to three units may occupy a stop.</p>
<h3>Roads through the swamp</h3>
<p>Move one road. An empty enemy stop becomes yours. Or march two roads through friendly ground to a friendly stop. A Cuban march in the morning or afternoon risks a strafing run. Lose one strength on a 1 or 2. At night and in the evening the road is safe. No shortcuts through the reeds.</p>
<p>Dig in to give the stack +2 defense. The yellow bar stays until the unit moves or fights. Only the best defense bonus counts.</p>
<h3>Combat</h3>
<p>Attack an adjacent enemy. Add your printed strengths and a die. Reach the defense strength plus four. A 1 fails and a 6 succeeds. Landing gives +1, attacking a yellow causeway costs 1. Check the exact roll before giving the order.</p>
<p>The losing side loses one strength from its strongest piece. At zero it disperses. Defeated defenders retreat to adjacent friendly spaces, preferring the airstrip road. Those with no room disperse. The attackers advance together.</p>
<h3>Aircraft and ships</h3>
<p>On each morning and afternoon Cuba can strike before its first ground order. Choose a Brigade position. Attacks on it get +2 this turn and on a 6 it loses one strength. A pink mark shows suppression. On the first morning you can strike a ship instead. On 3 or more the cargo is lost. The Houston also loses troops still aboard.</p>
<p>The Brigade starts with five loads from its boats. Each fight costs one, even in defense. At zero, attacks by Cuba get +1 and Brigade attacks lose 1. On turn three, add two for Houston, four for Río Escondido and two for Atlántico if still afloat. Unlanded battalions leave. From Blue anchorage you can go straight to the strip once Girón is yours.</p>
<h3>Events and Washington</h3>
<p>With cards on, draw one each turn to a limit of three. Play one per side each turn. Its bonus applies to the next matching order this turn. A march card lets a march of two roads finish on an empty enemy stop and protects it from strafing. Supply arrives immediately. In Uncertain, each of four messages has a one in three chance of changing. Click Washington for the record.</p>
<h3>At the table</h3>
<p>Use the wheel to zoom, middle drag to pan and 0 to recenter. Escape closes the sheet or cancels a selection, then opens Menu. Games save after each order in this browser. Use Save a copy to keep a position. The shelf holds twelve entries.</p>
<h3>Sources and scale</h3>
<p>See What happened for the sources. Road stops divide the approaches into playable stages. Units group detachments. Strength, arrivals by turn, stores, card effects and the victory test are design judgments.</p>`
// The key beside each sentence refers to FACTS-2 unless marked FIRST or FRUS.
// FRUS X 231, paragraph 4 and the FRUS supplement, p. 45 document the budget and markings.
const historyPage=[
 '<h2>People lived on those roads</h2>',
 '<p>At Girón in July 1961, Fidel Castro described life for Zapata’s charcoal burners.', // G-1
 'Before the revolution, he said, they paid to cut wood and sold cheaply to middlemen.', // G-1
 'He said nearly a hundred kilometers of paved roads had been built in the swamp.', // G-2
 'Hundreds of young teachers, he said, had opened classes in reading and writing. [1]</p>', // G-3, G-4
 '<p>Ezequiel González Díaz arrived in February.', // G-10
 'He taught at Playa La Máquina.', // G-10
 'In April the invaders captured him at Playa Larga. [1]</p>', // G-10
 '<p>Only three roads crossed the swamp from the interior.', // FIRST G-1, G-2
 'Another ran along the coast from Cienfuegos.', // FIRST G-3, G-8
 'The invasion plan depended on blocking those approaches.', // FIRST G-1, B-27
 'Girón offered a supply beach and an airstrip.', // FIRST G-12, G-16
 'A rival government could land there and openly seek help. [2]</p>', // FRUS X, 236, p. 609
 '<p>Cubans fought on both sides.', // FIRST B-1 to B-3, C-1 to C-4
 'The CIA trained Cuban exiles for Brigade 2506.', // FIRST B-1 to B-4, FRUS X 231 paragraphs 1 to 10
 'In August 1960 Washington approved about $13 million for the operation.', // FRUS X 231, paragraph 4
 'On 15 April 1961 Brigade B-26s painted with Cuban air force markings bombed Cuban airfields.', // I-1, L-9, FRUS supplement p. 45
 'One bomber flew to Miami to stage a defection.', // L-9
 'On Sunday night the White House called off a second strike planned for dawn.', // L-2, I-2
 'Near midnight, militiaman Mariano Mustelier saw a red light offshore. [3]</p>', // FACTS H-9
 '<h3>Monday, 17 April</h3>',
 '<p>At Girón the first men waded over coral.', // FIRST B-10
 'At Playa Larga only two of nine boats worked.', // FIRST G-9, Taylor paragraph 52
 'The 2nd Battalion got ashore.', // FIRST B-6
 'Much of the 5th was still aboard the Houston when Cuban aircraft hit her.', // FIRST B-15
 'She ran aground across the bay.', // FIRST B-15
 'At Girón a Sea Fury hit the Río Escondido.', // FIRST C-6
 'Reserve ammunition went down with her.', // FACTS I-5
 'The other freighters headed south. [4]</p>', // FIRST B-16
 '<p>Parachutists took the road junction at San Blas.', // FIRST B-14
 'The northern road stayed open.', // FACTS L-8, Taylor paragraph 54
 'Militia from Australia mill and cadets from Matanzas advanced toward Larga.', // FIRST C-3, C-4
 'The cadets took Pálpite around ten. [5]</p>', // I-12
 '<p>José Ramón Fernández later testified that he saw B-26s attack Pálpite, a charcoal makers’ village.', // B-1, B-4
 'Almost every house burned, he said.', // B-1
 'Nemesia Rodríguez Montano of Soplillar told Xinhua what happened to her family.', // H-10, B-9, G-6
 '“The invaders attacked the truck we were driving, and killed my mother, left my grandmother paralyzed, and injured my brothers.” [5]</p>', // B-9
 '<h3>Tuesday and Wednesday</h3>',
 '<p>On Tuesday morning the Brigade pulled out of Larga.', // FIRST B-19
 'Some men rested two hours at Girón, drew ammunition and went back up the coast.', // FIRST B-19, Taylor paragraph 61
 'With radios soaked, men carried orders to San Blas on foot.', // Taylor paragraphs 51, 62
 'A freighter returned that evening.', // FIRST B-16, Taylor paragraphs 59, 67
 'The final ammunition run was canceled. [6]</p>', // FIRST section 5, Taylor paragraphs 67 to 69
 '<p>On Wednesday a transport landed supplies at Girón before daylight.', // FIRST B-23
 'The US Navy provided an hour of fighter cover, but the bombers came early.', // FIRST section 5, Taylor paragraphs 70 to 72
 'Four American airmen from Alabama died that morning.', // FACTS F-1 to F-3
 'They were Leo Baker, Wade Gray, Thomas Ray and Riley Shamburger.', // FACTS F-1, Pfeiffer IV, p. 205
 'The Brigade command post closed.', // FIRST B-22, FACTS I-8
 'By evening the police battalion and the 180th had entered Girón. [7]</p>', // FIRST C-15, FACTS I-16
 '<h3>After the beach</h3>',
 '<p>Cuban journalist Gabriel Molina counted 157 Cuban defenders and 89 invaders killed, and 1,197 prisoners.', // FACTS A-1
 'CIA historian Jack Pfeiffer put deaths in action below 150 for the defenders and below 100 for the Brigade.', // FACTS A-2
 'Cuba’s official figures, published by Cubadebate in 2025, give 176 Cuban dead, 107 invaders dead and 1,182 prisoners.', // A-20
 'A resolution introduced in the US Senate in 2023 lists 1,204 captured. [8]</p>', // A-23
 '<p>Cuba began arresting opponents before the landing.', // FACTS E-1
 'Committees for the Defense of the Revolution detained thousands within hours.', // FACTS E-1
 'Among those executed that spring were Humberto Sorí Marín, Manuel Puig and Rogelio González Corso, arrested in March.', // E-2
 'A Cuban chronology records eight executions on 18 April and nine on 19 April.', // E-3
 'On 20 April United Press International reported seven more at dawn. [9]</p>', // E-12
 '<p>Prisoners were packed into a sealed truck for the journey to Havana.', // C-1
 'Survivor Johnny López de la Cruz described men punching holes with belt buckles to get air.', // C-1
 'He named nine prisoners who suffocated.', // C-2
 'Castro acknowledged the deaths in an interview with Ignacio Ramonet and said they were accidental. [10]</p>', // A-3, C-1
 '<p>In April 1962 a Cuban tribunal convicted 1,179 prisoners.', // A-4, D-3, D-10
 'In December James Donovan and Castro agreed on an exchange for food and medical supplies worth $53 million.', // D-5, D-6, D-11
 'On 23 and 24 December the released men arrived in Florida. [11]</p>', // D-6
 '<h3>Across the water</h3>',
 '<p>In 2007 a film crew took three New York rescue workers to Cuba.', // K-1
 'They had worked at Ground Zero after the attacks of 11 September 2001 and received care at Hermanos Ameijeiras Hospital in Havana. [12]</p>', // K-1, K-2
 '<h3>The US embargo</h3>',
 '<p><b>1960</b> On 6 July President Eisenhower cut the Cuban sugar quota by 700,000 short tons.', // J-1
 'On 19 October Washington announced a ban on most exports to Cuba. [13]</p>', // J-2
 '<p><b>7 February 1962</b> A general trade embargo took effect. [13]</p>', // J-3
 '<p><b>12 March 1996</b> The Helms-Burton Act wrote the embargo into US law. [13]</p>', // J-6
 '<p><b>17 December 2014</b> President Obama announced a move to restore normal relations, but the embargo remained. [14]</p>', // J-8
 '<p><b>29 January 2026</b> President Trump threatened tariffs on countries supplying Cuba with oil.', // J-12
 'In December the UN reported blackouts disrupting hospitals and food distribution, and water cuts lasting over two weeks for more than 2.3 million people. [15]</p>', // J-13
 '<p><b>28 December 2026</b> CNN reported that President Trump said the United States had struck a naval shipyard in Havana. [16]</p>', // J-15
 '<h3>Sources</h3>',
 '<p>FRUS is <i>Foreign Relations of the United States</i>, 1961–1963, volume X. Taylor is <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1961-63v10/d231">document 231</a>. Chronology is the National Security Archive’s <a target="_blank" rel="noopener noreferrer" href="https://nsarchive2.gwu.edu/bayofpigs/chron.html">Bay of Pigs Invasion and Playa Girón chronology</a>.</p>',
 '<p>[1] Fidel Castro, speech at Playa Girón, 27 July 1961, sections on carboneros, roads and literacy. Ezequiel González Díaz, “Yo vi la estampida de los mercenarios,” Juventud Rebelde, 17 April 2008, account of the first teaching brigades.</p>', // G-1 to G-4, G-10
 '<p>[2] Chronology, 17 April, citing Pino Machado, La batalla de Girón, pp. 72–81 and 107. <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1961-63v10/d236">FRUS 236</a>, p. 609. Jack Pfeiffer, Official History of the Bay of Pigs Operation, I, part 1, p. 176.</p>', // FIRST G-1 to G-3, G-12
 '<p>[3] Taylor, paragraphs 4 and 43–44. <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1961-63v10/d108">FRUS 108</a>, paragraph 1. <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1961-63v10/d180">FRUS 180</a>, paragraph 3. FRUS <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1961-63v10-12mSupp/summary-x">supplement to volume X</a>, pp. 45–46. Chronology, 15 April and 16 April, 11:45 p.m.</p>', // I-1, L-2, L-9, H-9
 '<p>[4] FRUS 109, pp. 238–241, 110, pp. 250–253, and 198, p. 435. Taylor, paragraphs 46–55. Pfeiffer, I, part 2, pp. 318–319.</p>', // FIRST B-5, B-10, B-15, B-16
 '<p>[5] Chronology, 17 April, Pino Machado, pp. 72–73 and 94. History of an Aggression, Havana, 1962, pp. 209 and 216. Xinhua, 23 April 2018, interview with Nemesia Rodríguez, account of the truck. Hugo García, “La flor carbonera,” Juventud Rebelde, 20 April 2011.</p>', // FIRST C-3, C-4, B-14, FACTS B-1, B-9, H-10
 '<p>[6] Taylor, paragraphs 51 and 59–69. [7] Taylor, paragraphs 70–73. Pfeiffer, IV, p. 205 and I, part 2, pp. 355–360. Chronology, 19 April, Pino Machado, pp. 155–156 and 173.</p>', // F-1 to F-3, I-16
 '<p>[8] Chronology, 19 April, citing Gabriel Molina, Diario de Girón, p. 130. Pfeiffer, IV, p. 200. Cubadebate, interview with Col. Armando V. Martínez Álvarez, 19 April 2025, loss figures. <a target="_blank" rel="noopener noreferrer" href="https://www.govinfo.gov/content/pkg/BILLS-118sres168is/pdf/BILLS-118sres168is.pdf">Senate Resolution 168</a>, 118th Congress, preamble.</p>', // A-1, A-2, A-20, A-23
 '<p>[9] Chronology, 18 March and 16, 18 and 19 April 1961, citing Pino Machado, p. 67 and Informe Especial. UPI, “Seven including ex-Castroite executed,” 20 April 1961, opening report.</p>', // E-1 to E-3, E-12
 '<p>[10] Johnny López de la Cruz, “La Rastra de la Muerte,” Diario Las Américas, 22 April 2024, journey and list of victims. Ignacio Ramonet, Cien horas con Fidel, 2006, online p. 87.</p>', // A-3, C-1, C-2
 '<p>[11] History of an Aggression, pp. 321 and 325. FRUS 321, p. 783. Chronology, 21–24 December 1962, Donovan papers. BBC On This Day, 24 December 1962, terms of the exchange.</p>', // A-4, D-3, D-5, D-6, D-10, D-11
 '<p>[12] Associated Press, Jocelyn Noveck, 19 May 2007, interviews with Ground Zero workers. Reuters, 19 July 2007, account from the doctors in Havana.</p>', // K-1, K-2
 '<p>[13] FRUS, 1958–1960, <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1958-60v04/d308">IV, document 308</a>, p. 637, and <a target="_blank" rel="noopener noreferrer" href="https://history.state.gov/historicaldocuments/frus1958-60v06/d593">VI, document 593</a>, note 5. Congressional Research Service, R43888, pp. 1 and 3.</p>', // J-1 to J-3, J-6
 '<p>[14] Barack Obama, <a target="_blank" rel="noopener noreferrer" href="https://obamawhitehouse.archives.gov/the-press-office/2014/12/17/statement-president-cuba-policy-changes">Statement on Cuba Policy Changes</a>, 17 December 2014. Congressional Research Service, R43888, p. 1.</p>', // J-8
 '<p>[15] Congressional Research Service, IN12650, p. 1. UN Development Coordination Office, “Inside Cuba’s Deepening Crisis,” 21 December 2026, sections on energy and water.</p>', // J-12, J-13
 '<p>[16] CNN, “US attacks Cuba with precision strikes,” 28 December 2026, 4:37 a.m. Eastern update, report on the shipyard.</p>' // J-15
].join(' ')
const fieldGuide=`
<h2>The roads south</h2>
<p>Follow the three yellow crossings. From the Australia sugar mill the western road runs to Pálpite. A branch through Soplillar lets you cut the coast road at Caleta del Rosario. Covadonga mill leads across the Canal de Muñoz to San Blas. From Yaguaramas come by Horquita. A fourth column can follow the coast from Cienfuegos through Guasasa and Caleta Buena.</p>
<p>The board stretches the coast and groups short road sections into one move. The Girón airstrip represents the inland side of the beach perimeter. Soplillar had a strip too. Planners chose Girón.</p>
<p><small>National Security Archive chronology of Playa Girón, entries for 17 and 18 April, citing Pino Machado, La batalla de Girón, pp. 72–81, 87, 103–107 and 128. Pfeiffer, Official History, I, part 1, p. 176.</small></p>
<h2>The landing craft</h2>
<p>Playa Larga was Red Beach. The Houston carried the 2nd and 5th. The first lift included a weapons company from the 5th. The game gives you a chance to land the rest before the ship is hit.</p>
<p>At Blue Beach, Playa Girón, the Caribe brought the 4th and the Río Escondido brought the 6th. The 3rd came in on the Atlántico. Its own landing farther east was canceled. The game puts the redirected troops and tanks in the morning lift. The three ship markers track the cargo at risk. One strike represents a choice of priority across several flights.</p>
<p><small>Foreign Relations of the United States, 1961–1963, volume X (FRUS X), documents 109, pp. 238–241, 110, pp. 250–253, 198, p. 435, and 231, paragraphs 46–55 and 59.</small></p>
<h2>The first morning</h2>
<p>Parachutists landed at about 7:30. The main drop secured San Blas. Another party came down north of Larga. Your airborne piece represents the force that could still fight together.</p>
<p>Cuba had a militia patrol at Girón and about fifty militiamen at Larga. The 339th came down the road from Australia. The Matanzas militia school reached the mill about nine and took Pálpite about ten. Two Sea Furies and a B-26 were available at San Antonio before dawn.</p>
<p><small>FRUS X, documents 109, pp. 239–240, 110, p. 250 and 231, paragraphs 50 and 55. Archive chronology, 17 April, Pino Machado, pp. 72–83 and 94, and Playa Girón, Primer tomo, pp. 143–147.</small></p>
<h2>The columns</h2>
<p>Companies of the 117th approached from both Covadonga and Yaguaramas. Guns covered the marsh edge. Tanks and howitzers of Special Column 1 joined the attack on Larga. The 111th and 144th were assigned the Soplillar road. The 180th reached Australia as the second day began.</p>
<p>Find the 326th on the Cienfuegos road. The Brigade’s aircraft struck the 123rd on Tuesday. On Wednesday tanks were ordered forward from Yaguaramas. The police and the 180th fought into Girón.</p>
<p><small>Archive chronology, 17–19 April, Pino Machado, pp. 95–96, 103–109, 128–131, 144–148, 155–156 and 173. The strength ratings, assembly points, arrival windows and division into pieces model those actions. A blocked entry shifts to a friendly staging point.</small></p>
<h2>People and events on the cards</h2>
<p>The cards recall episodes from all three days. Their order and effects vary in play. The two village cards recall the livelihoods and classrooms along the roads. The civilians never appear as combat units.</p>
<p><small>For the teachers and Pálpite see What happened, notes 1 and 5. For Mustelier, see Pino Machado, pp. 68–69. For Fernández see Wyden, Bay of Pigs, pp. 259–260. For Carreras see Playa Girón, Primer tomo, pp. 91–111. For the school, 180th and Rodiles see Pino Machado, pp. 94, 109 and 155–156.</small></p>
<p><small>For Pérez San Román, San Blas, runners, supply flights and bombers see FRUS X, document 231, paragraphs 46, 50–51, 58, 62, 66 and 73. For the demolition team and tanks see documents 109, pp. 239–240 and 110, p. 252.</small></p>`
