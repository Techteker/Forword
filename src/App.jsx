import React,{useEffect,useMemo,useState} from 'react';
import {supabase,isSupabaseConfigured} from './lib/supabase';
import {Search,MapPin,Bell,UserRound,Menu,Bookmark,Share2,Heart,ChevronRight,ArrowUpRight,Wallet,CreditCard,ShieldCheck,TrendingUp,Newspaper,Home,Grid2X2,Gift,Filter,X,Clock,IndianRupee,Landmark,BriefcaseBusiness,Copy,Users,CheckCircle,ArrowLeft} from 'lucide-react';
const products=[
{type:'Credit Cards',name:'Find a card that fits your lifestyle',desc:'Compare fees, rewards and key benefits.',icon:CreditCard,color:'lavender',cta:'Explore cards'},
{type:'Insurance',name:'Protect what matters most',desc:'Understand health, life and motor cover options.',icon:ShieldCheck,color:'mint',cta:'Explore insurance'},
{type:'Savings Accounts',name:'Make your savings work harder',desc:'Compare account features and charges.',icon:Landmark,color:'peach',cta:'Compare accounts'},
{type:'Investments',name:'Start investing with clarity',desc:'Learn about mutual funds, deposits and more.',icon:TrendingUp,color:'sky',cta:'Explore investments'},
{type:'Demat Accounts',name:'Take your first step into markets',desc:'Compare providers, features and costs.',icon:BriefcaseBusiness,color:'rose',cta:'View providers'}
];
const categories=['All','Business','Markets','Technology','India','Personal Finance'];
function App(){
 const [tab,setTab]=useState('Home'),[category,setCategory]=useState('All'),[query,setQuery]=useState(''),[saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem('forword_saved')||'[]')}catch{return []}}),[liked,setLiked]=useState(()=>{try{return JSON.parse(localStorage.getItem('forword_liked')||'[]')}catch{return []}}),[active,setActive]=useState(null),[menu,setMenu]=useState(false),[copied,setCopied]=useState(false);
 const [session,setSession]=useState(null);
 const [stories,setStories]=useState([]);
 const [newsLoading,setNewsLoading]=useState(false);
 useEffect(()=>{
  if(!isSupabaseConfigured)return;
  let cancelled=false;
  const loadNews=async()=>{
   setNewsLoading(true);
   const {data,error}=await supabase.from('articles').select('id,title,summary,content,image_url,source_name,source_url,category,published_at').eq('is_published',true).order('published_at',{ascending:false});
   if(!cancelled){
    if(error) console.error('Forword news load failed:',error.message);
    else setStories((data||[]).map((a,i)=>({id:a.id,tag:(a.category||'India').toUpperCase(),time:new Date(a.published_at).toLocaleDateString('en-IN',{day:'numeric',month:'short'}),title:a.title,desc:a.summary||'',content:a.content||'',source:a.source_name||'Forword Desk',tone:['blue','purple','pink','mint'][i%4],symbol:'F',image_url:a.image_url,source_url:a.source_url})));
    setNewsLoading(false);
   }
  };
  loadNews();
  return ()=>{cancelled=true};
 },[]);
 useEffect(()=>{if(!isSupabaseConfigured)return;supabase.auth.getSession().then(({data})=>setSession(data.session));const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>setSession(nextSession));return ()=>subscription.unsubscribe();},[]);
 const filtered=useMemo(()=>stories.filter(s=>(category==='All'||s.tag.toLowerCase()===category.toLowerCase()||category==='India')&&((s.title+' '+s.desc).toLowerCase().includes(query.toLowerCase()))),[category,query]);
 const toggleSave=t=>setSaved(v=>{const next=v.includes(t)?v.filter(x=>x!==t):[...v,t];localStorage.setItem('forword_saved',JSON.stringify(next));return next});
 const toggleLike=t=>setLiked(v=>{const next=v.includes(t)?v.filter(x=>x!==t):[...v,t];localStorage.setItem('forword_liked',JSON.stringify(next));return next});
 const shareStory=async story=>{const url=window.location.origin+'/?story='+encodeURIComponent(story.title);const message=story.title+'\\n\\n'+story.desc+'\\n\\nRead on Forword: '+url;try{if(navigator.share){await navigator.share({title:story.title,text:story.desc,url})}else if(navigator.clipboard){await navigator.clipboard.writeText(message);setCopied(true);setTimeout(()=>setCopied(false),1800)}else{window.prompt('Copy this news link',message)}}catch(e){}};
 const referralCode='FORWORD2026';
 const referralLink='https://forword.in/signup?ref='+referralCode;
 const shareReferral=async()=>{const message='Join me on Forword for simple news and financial insights. Use my referral code '+referralCode+': '+referralLink;try{if(navigator.share)await navigator.share({title:'Join Forword',text:message,url:referralLink});else{await navigator.clipboard.writeText(message);setCopied(true);setTimeout(()=>setCopied(false),1800)}}catch(e){}};
 const nav=[['Home',Home],['Category',Grid2X2],['Offers',Gift],['Profile',UserRound]];
 const seoPages={
  Home:{title:'Forword — India News & Financial Products, Made Simple',description:'Read clear business, market and technology news. Explore credit cards, insurance, savings accounts and investment information with Forword.'},
  Category:{title:'Compare Financial Products | Forword',description:'Explore credit cards, insurance, savings accounts, investments and demat account information. Understand features, fees and eligibility before deciding.'},
  Offers:{title:'Financial Offers & Benefits | Forword',description:'Explore featured financial product offers and learn about provider benefits, terms and eligibility on Forword.'},
  Profile:{title:'Your Forword Profile',description:'Manage your Forword experience and saved news stories.'},
  Referral:{title:'Refer & Earn | Forword',description:'Invite friends to Forword and track referral rewards.'},
  Saved:{title:'Saved News Stories | Forword',description:'Find the news stories you saved to read later on Forword.'},
  News:{title:'Latest News & Updates | Forword',description:'Explore business, markets, technology and personal finance news explained in simple language.'}
 };
 useEffect(()=>{
  const page=seoPages[tab]||seoPages.Home;
  document.title=page.title;
  let meta=document.querySelector('meta[name="description"]');
  if(meta) meta.setAttribute('content',page.description);
  const ogTitle=document.querySelector('meta[property="og:title"]');
  const ogDescription=document.querySelector('meta[property="og:description"]');
  const twitterTitle=document.querySelector('meta[name="twitter:title"]');
  const twitterDescription=document.querySelector('meta[name="twitter:description"]');
  if(ogTitle) ogTitle.setAttribute('content',page.title);
  if(ogDescription) ogDescription.setAttribute('content',page.description);
  if(twitterTitle) twitterTitle.setAttribute('content',page.title);
  if(twitterDescription) twitterDescription.setAttribute('content',page.description);
 },[tab]);
 return <div className="app-shell">
  <header className="topbar"><div className="brand"><button className="icon-btn menu-btn" onClick={()=>setMenu(!menu)}><Menu size={21}/></button><span className="brand-mark">F</span><span>Forword</span></div><div className="location"><MapPin size={15}/> India <span className="online-dot"/></div><div className="top-actions"><button className="icon-btn" aria-label="Notifications"><Bell size={19}/></button><button className="avatar" onClick={()=>setTab('Profile')}>R</button></div></header>
  {menu&&<div className="menu-pop"><button onClick={()=>{setTab('Home');setMenu(false)}}>Home</button><button onClick={()=>{setTab('Category');setMenu(false)}}>Financial products</button><button onClick={()=>{setTab('Offers');setMenu(false)}}>Offers</button><button onClick={()=>{setTab('Referral');setMenu(false)}}>Refer & Earn</button></div>}
  <main>
   {tab==='Home'&&<><section className="loan-banner"><div className="loan-copy"><p>Get Loan Upto</p><h1>₹10 Lakh</h1><button onClick={()=>setTab("Category")}>Compare Loan <ArrowUpRight size={19}/></button></div><div className="loan-art"><span>₹</span><i>🪙</i><b>✓</b></div></section>
    <div className="searchbar"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search news, cards, insurance..."/><button onClick={()=>setQuery('')}><X size={16}/></button></div>
    <section className="section"><div className="section-head"><div><h2>Latest News</h2></div><button className="text-link" onClick={()=>setTab('News')}>View all <ChevronRight size={16}/></button></div>
     <div className="chips">{categories.map(c=><button key={c} className={category===c?'chip active':'chip'} onClick={()=>setCategory(c)}>{c}</button>)}</div>
     <div className="story-list">{filtered.map((s,i)=><article className="story-card" key={s.title}><div className={'story-visual '+s.tone}><span>{s.symbol}</span><small>{s.tag}</small></div><div className="story-content"><div className="meta">{s.tag} <span>•</span> {s.time}</div><h3>{s.title}</h3><p>{s.desc}</p><div className="story-foot"><span>{s.source}</span><div><button onClick={()=>toggleLike(s.title)} aria-label={liked.includes(s.title)?'Unlike story':'Like story'} title="Like"><Heart size={17} fill={liked.includes(s.title)?'currentColor':'none'}/></button><button onClick={()=>toggleSave(s.title)} aria-label="Save story" title="Save"><Bookmark size={17} fill={saved.includes(s.title)?'currentColor':'none'}/></button><button onClick={()=>shareStory(s)} aria-label="Share story" title="Share"><Share2 size={17}/></button><button onClick={()=>setActive(s)} aria-label="Read story" title="Read"><ArrowUpRight size={17}/></button></div></div></div></article>)}
     {newsLoading&&<div className="empty">Loading latest Forword stories...</div>}{filtered.length===0&&!newsLoading&&<div className="empty">No published stories yet. New articles written by the Forword team will appear here.</div>}</div>
    </section>
    <section className="section finance-section"><div className="section-head"><div><h2>Financial Products</h2></div><button className="text-link" onClick={()=>setTab('Category')}>See all <ChevronRight size={16}/></button></div><div className="product-grid">{products.slice(0,4).map(p=><ProductCard key={p.type} p={p} onClick={()=>setActive(p)}/>)}</div></section>
    <section className="promo"><div><span className="promo-label">FORWORD MONEY GUIDE</span><h2>Big financial words.<br/>Simple explanations.</h2><p>Build confidence before you choose.</p><button onClick={()=>setTab('Category')}>Explore guides <ArrowUpRight size={16}/></button></div><div className="promo-icon"><Wallet size={64}/><span>₹</span></div></section>
   </>}
   {tab==='Category'&&<><section className="page-intro"><p className="eyebrow">EXPLORE</p><h1>Financial products</h1><p className="subtle">Compare options and understand the details before you decide.</p></section><div className="product-grid category-grid">{products.map(p=><ProductCard key={p.type} p={p} onClick={()=>setActive(p)}/>)}</div><div className="disclaimer">Forword provides educational information and comparison tools. Product availability, eligibility and terms are set by each provider.</div></>}
   {tab==='Offers'&&<><section className="page-intro"><h1>Offers</h1><p className="subtle">Discover deals and exclusive benefits.</p></section><div className="offer-card"><div className="offer-art"><CreditCard size={58}/><span>₹</span></div><div><span className="offer-tag">FEATURED OFFER</span><h2>Discover card benefits</h2><p>Review rewards, fees and eligibility from participating providers.</p><button className="primary-btn" onClick={()=>setTab('Category')}>Explore credit cards <ArrowUpRight size={16}/></button></div></div></>}
   {tab==='Profile'&&<><section className="page-intro"><p className="eyebrow">YOUR SPACE</p><h1>Your profile</h1></section><div className="profile-card"><div className="profile-avatar">R</div><div><h2>Rajendar Rana</h2><p className="subtle">Welcome to Forword</p></div></div><div className="profile-links"><button onClick={()=>setTab('Saved')}><Bookmark/> Saved stories <ChevronRight/></button><button onClick={()=>setTab('Category')}><Wallet/> Financial products <ChevronRight/></button><button onClick={()=>setTab('Referral')}><Users/> Refer & Earn <ChevronRight/></button><button><Bell/> Notifications <ChevronRight/></button></div></>}
   {tab==='Referral'&&<><section className='page-intro'><p className='eyebrow'>GROW WITH FORWORD</p><h1>Refer & Earn</h1><p className='subtle'>Invite friends to discover news and financial insights with Forword.</p></section><section className='referral-hero'><div className='referral-illustration'><Users size={58}/><span>🎁</span></div><div><span className='offer-tag'>INVITE. SHARE. GROW.</span><h2>Good things are better shared!</h2><p>Share your referral code with friends. Reward eligibility and terms will be shown here when the referral programme is activated.</p></div></section><div className='referral-code-card'><span className='eyebrow'>YOUR REFERRAL CODE</span><div className='referral-code-row'><strong>{referralCode}</strong><button onClick={async()=>{try{await navigator.clipboard.writeText(referralCode);setCopied(true);setTimeout(()=>setCopied(false),1800)}catch(e){}}}><Copy size={17}/>{copied?'Copied':'Copy'}</button></div><small>Referral link: {referralLink}</small><button className='primary-btn referral-share' onClick={shareReferral}><Share2 size={17}/> Invite Friends</button></div><div className='referral-stats'><div><Users/><b>0</b><small>Friends Invited</small></div><div><CheckCircle/><b>0</b><small>Successful Referrals</small></div><div><Wallet/><b>₹0</b><small>Rewards Earned</small></div></div><h2 className='section-title'>How it works</h2><div className='referral-steps'><div><b>1</b><section><strong>Share your code</strong><p>Send your unique referral link to friends.</p></section></div><div><b>2</b><section><strong>Your friend joins</strong><p>They sign up using your referral link.</p></section></div><div><b>3</b><section><strong>Earn rewards</strong><p>Eligible rewards will be credited after programme rules are configured.</p></section></div></div><p className='disclaimer'>Referral rewards are not active yet. No cash or reward is guaranteed. The final reward amount, eligibility, fraud checks and payout terms must be configured before launch.</p></>}
   {tab==='Saved'&&<><section className="page-intro"><p className="eyebrow">READ LATER</p><h1>Saved stories</h1></section>{stories.filter(s=>saved.includes(s.title)).map(s=><article className="saved-row" key={s.title}><div><span className="meta">{s.tag}</span><h3>{s.title}</h3></div><button onClick={()=>toggleSave(s.title)}><X/></button></article>)}</>}
   {tab==='News'&&<><section className="page-intro"><p className="eyebrow">LATEST UPDATES</p><h1>News</h1></section>{stories.map(s=><article className="saved-row" key={s.id||s.title} onClick={()=>setActive(s)}><div><span className="meta">{s.tag} · {s.time}</span><h3>{s.title}</h3><p className="subtle">{s.desc}</p></div><ChevronRight/></article>)}</>}
  </main>
  <nav className="bottom-nav">{nav.map(([n,Icon])=><button key={n} className={tab===n?'selected':''} onClick={()=>setTab(n)}><Icon size={20}/><span>{n}</span></button>)}</nav>
  {active&&<div className="modal-backdrop" onClick={()=>setActive(null)}><div className="detail-modal" onClick={e=>e.stopPropagation()}><button className="close-modal" onClick={()=>setActive(null)}><X/></button>{active.tag?<><span className="eyebrow">{active.tag} · {active.time}</span><h2>{active.title}</h2><p>{active.desc}</p>{active.content&&<p className="article-full-content">{active.content}</p>}{active.source_url&&<a className="text-link" href={active.source_url} target="_blank" rel="noreferrer">Original source <ArrowUpRight size={15}/></a>}<div className="modal-actions"><button className="primary-btn" onClick={()=>toggleLike(active.title)}><Heart size={16} fill={liked.includes(active.title)?'currentColor':'none'}/>{liked.includes(active.title)?'Liked':'Like'}</button><button className="primary-btn" onClick={()=>toggleSave(active.title)}>{saved.includes(active.title)?'Saved':'Save story'} <Bookmark size={16}/></button><button className="primary-btn" onClick={()=>shareStory(active)}><Share2 size={16}/> Share</button></div></>:<><div className={'modal-product-icon '+active.color}><active.icon size={32}/></div><span className="eyebrow">FINANCIAL PRODUCT</span><h2>{active.type}</h2><h3>{active.name}</h3><p>{active.desc}</p><div className="notice">Compare product features, fees, eligibility and official provider terms. Forword does not provide investment or financial advice.</div><button className="primary-btn" onClick={()=>setActive(null)}>{active.cta} <ArrowUpRight size={16}/></button></>}</div></div>}
 </div>
}
function ProductCard({p,onClick}){const Icon=p.icon;return <button className="product-card" onClick={onClick}><div className={'product-icon '+p.color}><Icon size={23}/></div><span className="product-type">{p.type}</span><h3>{p.name}</h3><p>{p.desc}</p><span className="product-link">{p.cta} <ArrowUpRight size={15}/></span></button>}
export default App;