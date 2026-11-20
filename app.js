// Load the data from the separate JSON file on the web server.
let allMatches = [];

fetch('data.json')
  .then(response => {
    if (!response.ok) throw new Error('Unable to load matches.json');
    return response.json();
  })
  .then(matches => {
	  allMatches = matches; // store globally
    const menuTree = buildMenuTree(matches);
    renderMenu(menuTree, matches);
    displayMatches(matches, 'All Matches');
  })
  .catch(error => {
    document.getElementById('matches').innerHTML =
      `<div class="error">${error.message}</div>`;
  });

function buildMenuTree(matches) {
  const root = {};
  matches.forEach(match => {
    const path = [
		match.Competition,
		match.Yr,
		match.Teams[1].Name
		
    ];

    let branch = root;
    path.forEach(category => {
      branch[category] ??= {};
      branch = branch[category];
    });
  });
  return root;
}


function renderMenu(tree, matches) {
  const menu = document.getElementById('menu');

  const all = document.createElement('li');
  all.innerHTML = `
    <div class="menu-row">
      <button class="toggle placeholder"></button>
      <button class="filter active">All Matches</button>
    </div>`;
  all.querySelector('.filter').onclick = e => filterMatches([], matches, e.currentTarget);
  menu.appendChild(all);

  Object.entries(tree).forEach(([name, children]) => {
    menu.appendChild(makeItem(name, children, [], 1, matches));
  });
}


function makeItem(name, children, parentPath, level, matches) {
  const path = [...parentPath, name];
  const li = document.createElement('li');
  li.className = `level-${level}`;

  const row = document.createElement('div');
  row.className = 'menu-row';

  const toggle = document.createElement('button');
  toggle.className = 'toggle';

  const filter = document.createElement('button');
  filter.className = 'filter';
  filter.textContent = name;
  filter.onclick = () => filterMatches(path, matches, filter);

  const childNames = Object.keys(children);
  if (!childNames.length) {
    toggle.classList.add('placeholder');
  } else {
    toggle.onclick = () => li.classList.toggle('open');
  }

  row.append(toggle, filter);
  li.appendChild(row);

  if (childNames.length) {
    const ul = document.createElement('ul');
    Object.entries(children).forEach(([childName, grandChildren]) => {
      ul.appendChild(makeItem(childName, grandChildren, path, level + 1, matches));
    });
    li.appendChild(ul);
  }
  return li;
}


function filterMatches(path, matches, button) {
  document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
  button.classList.add('active');

  const filtered = path.length === 0
    ? matches
    : matches.filter(match =>
        match.Competition === path[0] &&
        (path[1] ? match.Yr === path[1] : true) &&
		(path[2] ? match.Teams[0].Name === path[2] ||
				   match.Teams[1].Name === path[2] 
			: true)
      );

  const heading = path.length ? path.join(' / ') : 'All Matches';
  displayMatches(filtered, heading);
}


function displayMatches(items, heading) {
  document.getElementById('title').textContent = heading;
  document.getElementById('count').textContent =
    `${items.length} item${items.length === 1 ? '' : 's'}`;

  document.getElementById('matches').innerHTML = items.map(match => {
    const home = match.Teams[0];
    const away = match.Teams[1];

    return `
      <article class="card" onclick="showMatchDetails('${match.Key}')">
	<div class="scoreline">
	  <span class="home-name">${home.Name}</span>
	  <span class="home-score">${home.FullTimeScore}</span>
	  <span class="dash">-</span>
	  <span class="away-score">${away.FullTimeScore}</span>
	  <span class="away-name">${away.Name}</span>
	  ${match.ShowReport ? '<span class="report-icon">📄</span>' : '<span class="report-icon"></span>'}
	</div>

	</article>
      
      
    `;
  }).join('');
}

function showMatchDetails(key) {
  const match = allMatches.find(m => m.Key === key);
  if (!match) return;

  const home = match.Teams[0];
  const away = match.Teams[1];

  // Clear the main list
  document.getElementById('matches').innerHTML = '';

  // Update heading
  document.getElementById('title').textContent =``;
  document.getElementById('count').textContent = '';

  // Build detail HTML
  const html = `
  
    <article class="card match-detail">

    <!--<article border: 1px solid #dddddd;  style="background-image: url('background2.png'); background-repeat:repeat; ">        -->
	
		<div class="GridC TextBold">			
			<h1 width=100%; text-align:centre; >${home.Name} v ${away.Name}</h1>        
		</div>
	
		<div class="MainBox">            
			<div class="GridC TextBold">
				<Text>
					${match.Competition}<br>
					${match.Round_Title}<br>
					${new Date(match.MatchDate).toLocaleDateString('en-GB')}<br>
					${match.Location}<br>
					${match.KickoffTime}<br>
					(Attendance: ${match.Attendance})<br>
				</Text>
			</div>
			
			<div class="grid-container">    
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">
							<text class="TextBold" Style="text-align:center;">
								${home.Name}
							</text>                
							<br>                
							<text class="TextItal" Style="text-align:center;">
								${home.League}
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC2">    
				</div>    
				
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${away.Name}
							</text>                
							<br>                
							<text class="TextItal" Style="text-align:center;">
								${away.League}
							</text>            
						</div>        
					</div>    
				</div>
			</div>
			
			
			
			<div class="grid-container">    
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${home.FullTimeScore}                                    
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC2">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								Full Time
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${away.FullTimeScore}                                    
							</text>            
						</div>        
					</div>    
				</div>
			</div>
			
			
			<div class="grid-container">    
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${home.HalfTimeScore}                                    
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC2">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								Half Time
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${away.HalfTimeScore}                                    
							</text>            
						</div>        
					</div>    
				</div>
			</div>
			
			
			<div class="grid-container">    
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${home.Shirt}
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC2">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								Shirts
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${away.Shirt}
							</text>            
						</div>        
					</div>    
				</div>
			</div>
			
			<div class="grid-container">    
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${home.Shorts}
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC2">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								Shorts
							</text>            
						</div>        
					</div>    
				</div>    
				
				<div class="GridC1">        
					<div class="grid-container">            
						<div class="GridC"Style="text-align:center;">                
							<text class="TextBold" Style="text-align:center;">
								${away.Shorts}
							</text>            
						</div>        
					</div>    
				</div>
			</div>
			
			
			<!--- Done to HERE -->
			
			<div class="grid-container" stlye="border: 3px solid #dddddd;">    <!-- Left Player Column -->    <div class="column GridC1">        <div class="grid-container">            <div class="GridC1"Style="text-align:center;">                <text class="TextBold" Style="text-align:center;">Players</text>                <div style="text-align:left;  margin:1px;"><text class="TextStyl">1. </text><text class="TextStyl">Ralph Hawley (GK)</text><br><text class="TextStyl">2. </text><text class="TextStyl">John Strafford</text><br><text class="TextStyl">3. </text><text class="TextStyl">John Fairhurst</text><br><text class="TextStyl">4. </text><text class="TextStyl">David Goodwin</text><br><text class="TextStyl">5. </text><text class="TextStyl">Martin Wilkes</text><br><text class="TextStyl">6. </text><text class="TextStyl">John Heaton</text><br><text class="TextStyl">7. </text><text class="TextStyl">Michael Fenoughty</text><br><text class="TextStyl">8. </text><text class="TextStyl">Roger Barratt</text><br><text class="TextStyl">9. </text><text class="TextStyl">Bernard Coley</text><br><text class="TextStyl">10. </text><text class="TextStyl">Barry McArthur</text><br><text class="TextStyl">11. </text><text class="TextStyl">George Mansell</text><br><text class="TextStyl">12. </text><text class="TextStyl">Keith Kettleborough</text><br><text class="TextStyl">13. </text><text class="TextStyl"></text><br><text class="TextStyl">14. </text><text class="TextStyl"></text><br><text class="TextStyl">15. </text><text class="TextStyl"></text><br><text class="TextStyl">16. </text><text class="TextStyl"></text><br><text class="TextStyl">17. </text><text class="TextStyl"></text><br><text class="TextStyl">18. </text><text class="TextStyl"></text><br>                </div>            </div>        </div>    </div><div class="column GridC2" >    <div style="display:flex;justify-content: center; align-items: center; " >        <img src="Football.gif" width="100" height="100"/>    </div></div>    <div class="column GridC1">        <div class="grid-container">            <div class="GridC1"Style="text-align:center;">                <text class="TextBold" Style="text-align:center;">Players</text>                <div style="text-align:left; margin:1px;"><text class="TextStyl">1. </text><text class="TextStyl">Graham Piggott (GK)</text><br><text class="TextStyl">2. </text><text class="TextStyl">Peter Atkinson</text><br><text class="TextStyl">3. </text><text class="TextStyl">John Beresford</text><br><text class="TextStyl">4. </text><text class="TextStyl">David Stainwright</text><br><text class="TextStyl">5. </text><text class="TextStyl">Kevin Fallon</text><br><text class="TextStyl">6. </text><text class="TextStyl">John Gulson</text><br><text class="TextStyl">7. </text><text class="TextStyl">Roger Patrick</text><br><text class="TextStyl">8. </text><text class="TextStyl">Roger Rann</text><br><text class="TextStyl">9. </text><text class="TextStyl">William Naylor</text><br><text class="TextStyl">10. </text><text class="TextStyl">Ralph Brown</text><br><text class="TextStyl">11. </text><text class="TextStyl">John Brookes</text><br><text class="TextStyl">12. </text><text class="TextStyl">Steven Buckley</text><br><text class="TextStyl">13. </text><text class="TextStyl"></text><br><text class="TextStyl">14. </text><text class="TextStyl"></text><br><text class="TextStyl">15. </text><text class="TextStyl"></text><br><text class="TextStyl">16. </text><text class="TextStyl"></text><br><text class="TextStyl">17. </text><text class="TextStyl"></text><br><text class="TextStyl">18. </text><text class="TextStyl"></text><br>                </div>            </div>        </div>    </div></div><div class="grid-container" stlye="border: 3px solid #dddddd;">    <div class="column GridC1">        <div class="grid-container">            <div class="GridC1"Style="text-align:center;">                <text class="TextBold" Style="text-align:center;">Manager</text>                <div style="text-align:center;  margin:1px;  " >                    <text class="TextStyl">Keith Kettleborough</text>                </div>            </div>        </div>    </div><div class="column GridC2" ></div>    <div class="column GridC1">        <div class="grid-container">            <div class="GridC1"Style="text-align:center;">                <text class="TextBold" Style="text-align:center;">Manager</text>                <div style="text-align:center;  margin:1px;  " >                    <text class="TextStyl">David Agnew</text>                </div>            </div>        </div>    </div></div></br><div class="GridC TextBold">    <Text>Officials</text>    </br></br><text class="TextStyl">Mr  Robert Mees (Referee)  <i>Allestree</text></div></br><div class="GridC TextBold">    <p class="TextBold">Goals</p><p class="TextStyl">Michael Fenoughty   <i>(8 min)</i>   : 1-0</p><p class="TextStyl">Barry McArthur   <i>(25 min)</i>   : 2-0</p><p class="TextStyl">William Naylor   <i>(54 min)</i>   : 2-1</p><p class="TextStyl">Roger Rann   <i>(80 min)</i>   : 2-2</p><p class="TextStyl">Bernard Coley   <i>(82 min)</i>   : 3-2</p></div></div>			

	<!--	//</article>1  -->
	</article>
  `;

  document.getElementById('matches').innerHTML = html;
}


