import FilmRun from "./FilmRun";
import "./film.css";

// Without JavaScript the held scenes lie flat, one after another, and every
// sentence is readable.
const flat = `.film #top,.film .stage,.film .hold,.film .hold>div,.film #juew>div{height:auto!important;position:relative!important}
.film .act,.film .fill,.film #open,.film #ask2,.film .lines,.film #pace,.film .q,.film #qui,.film #meet,.film #withlove,.film #night,.film .title,.film #kumma,.film #listen,.film #zhi .lead,.film .hold .gloss,.film #end{position:relative!important;inset:auto!important;transform:none!important;visibility:visible!important;opacity:1!important;margin:0 0 24px!important;text-align:left!important}
.film .title{writing-mode:horizontal-tb;color:#fff!important;font-size:48px}.film #meet,.film #withlove{color:#fff}
.film .act,.film .hold>div{padding:70px 7vw 30px;overflow:visible!important}.film .act .fill{padding:0}.film #night{padding:40px 7vw!important}
.film .row{position:relative;font-size:12vw;margin:0;padding:0}
.film #a3 .row,.film #ghost,.film #hint,.film #ask,.film #cut,.film #face,.film #sunk,.film #xingM,.film #ground,.film .print,.film #ring,.film .brush,.film #dawn,.film #wall{display:none!important}
.film #disc{background:none}.film #land,.film #pace span{visibility:visible;opacity:1}
.film #withlove{font-size:14vw;line-height:1.2}.film #kumma,.film #write{font-size:9vw}.film #body{font-size:7.5vw}.film #pace{font-size:5vw}.film #chase{font-size:6vw}
.film #rem{font-size:32px}.film #aw{font-size:80px}.film .still{width:min(60vw,360px);height:auto;border-radius:50%;background:#fff;filter:grayscale(1);margin-bottom:24px}`;

// The homepage: film and paper. This is all of its words; filmRun.ts moves
// them. It is one still document, never re-rendered, so the script may set
// type and draw in it freely.
export default function Film() {
  return (
    <div className="film" data-paper data-film>
      <noscript>
        <style dangerouslySetInnerHTML={{ __html: flat }} />
      </noscript>
      <header id="bar"><a href="#name">Kumma Wu</a><nav aria-label="Main"><a href="/work/">Work</a><a href="/notes/">Writing</a><a href="mailto:dev@kumma.me">Email</a></nav></header>
      <div id="wearing" aria-hidden="true"></div>
      {/* The verse the page follows, read down the edge: 以觉成我 以我行爱 以身历情 守静观复. */}
      <nav id="index" aria-label="Chapters">
        <a href="#agency" aria-label="Become: through awareness, become a self"><b lang="zh-Hans">以觉成我</b><i>Become</i></a>
        <a href="#love" aria-label="Love: through the self, live love"><b lang="zh-Hans">以我行爱</b><i>Love</i></a>
        <a href="#catch-up" aria-label="Feel: through the body, live what is felt"><b lang="zh-Hans">以身历情</b><i>Feel</i></a>
        <a href="#rules" aria-label="Return: keep still, and watch the return"><b lang="zh-Hans">守静观复</b><i>Return</i></a>
      </nav>
      <div id="top">
      <span id="name"></span><span className="at" id="agency" style={{ top: "200svh" }}></span><span className="at" id="love" style={{ top: "565svh" }}></span>
      <div className="stage" id="stage">
        <section className="act on" id="a1" aria-label="Reacting. Strike out the Re and what is left is acting.">
          <p id="listen">Kumma Wu, Los Angeles. I write, build software, train, and trade.</p>
          <div id="wall" aria-hidden="true"></div>
          <div className="row main" id="line" aria-hidden="true"><span id="word"><span id="re">Re</span><span id="acting">acting.</span></span></div>
          <div id="cut"></div>
          <button id="ask" aria-label="Strike out the Re"></button>
          <div id="sheng"></div>
          <p className="title" id="t1" lang="zh-Hant">反省</p>
          <div id="open">
            <p>Habit and other people’s expectations can move me before I have asked whether I agree. I want to notice those influences, choose what I will act on, and answer for the consequences.</p>
            <p className="gloss"><b lang="zh-Hans">省</b>{" "}xǐng, to examine oneself</p>
          </div>
          <p id="hint">Scroll. Or strike out the “Re” yourself.</p>
        </section>

        <section className="act" id="a2" aria-label="Kumma">
          <noscript><img className="still" src="/og/face.png" width="600" height="600" alt="Kumma Wu" /></noscript>
          <canvas id="face" role="img" aria-label="Kumma Wu, a portrait in printed dots"></canvas>
          <div id="ask2"><h2>What is it<br />to be aware?</h2><p>Kumma Wu, Los Angeles</p></div>
          <p className="title" id="t3" lang="zh-Hant">我是誰</p>
          <h1 className="big" id="kumma">Kumma</h1>
        </section>
        <section className="act" id="a3" aria-label="I want to meet the world, acting with love.">
          <div id="sunk"></div>
          <div className="fill" id="sky"><div className="fill" id="disc">
            <div id="ai"></div>
            <div id="sheng2" aria-hidden="true"></div>
            <p className="q" id="meet">I want to meet<br />the world,<br /><span id="land">acting</span></p>
            <div className="row main" aria-hidden="true"><span><span id="gap">Re</span><span id="act">acting<span id="dot">.</span></span></span></div>
            <p className="title" id="t2" lang="zh-Hant">以愛相見</p>
            <p id="withlove">with love.</p>
            <div id="end"><p className="gloss"><b lang="zh-Hans">爱</b>{" "}ài, love</p></div>
          </div></div>
        </section>
      </div>
      </div>

      <section className="wrap two">
        <div className="say">
          <p>I believe imagination participates in the making of reality. I want to understand the self I observe, and let that understanding change how I live.</p>
          <p>I write, build software, and explore sound, movement, and imagined worlds. I read, train, and trade. These pages hold work and questions I’m still living with.</p>
          <p className="gloss red"><b lang="zh-Hans">我</b>{" "}wǒ, I, myself</p>
        </div>
        <div className="brush" id="wo" data-char="我"></div>
      </section>

      <section className="hold" id="zhi" aria-label="The body catches up"><span className="at" id="catch-up" style={{ top: "140svh" }}></span><div>
        <p className="lead">Understanding arrives first.</p>
        <p className="gloss"><b lang="zh-Hans">知</b>{" "}zhī, to know</p>
        <p className="title" lang="zh-Hant">知易行難</p>
        <div className="brush" id="zhiM"></div>
        <div className="lines big" id="ghost" aria-hidden="true"><span>The body</span><span>catches up.</span></div>
        <h2 className="lines big" id="body" aria-label="The body catches up."><span>The body</span><span>catches up.</span></h2>
      </div></section>
      <section className="wrap say">
        <p>I can understand an idea and still meet the same situation with an old response.</p>
        <p>I return to that gap through practice: noticing what I do, trying again, and letting experience revise what I thought I knew.</p>
      </section>

      <section className="hold" id="xing" aria-label="Three steps forward, two back."><span className="at" id="steps" style={{ top: "255svh" }}></span><div>
        <p className="title" lang="zh-Hant">進三退二</p>
        <h2 className="big" id="pace"><div><span>Three</span>{" "}<span>steps</span>{" "}<span>forward,</span></div><div><span>two</span>{" "}<span>back.</span></div></h2>
        <div id="ground"></div><i className="print"></i><i className="print"></i><i className="print"></i><i className="print b"></i><i className="print b"></i>
        <div className="brush" id="xingM"></div>
        <p className="gloss"><b lang="zh-Hans">行</b>{" "}xíng, to walk, to act</p>
      </div></section>

      <section className="wrap" id="xiu" aria-label="Practice">
        <span className="at" id="practice"></span>
        <ol id="verbs">
          <li><h3 className="big">Train.</h3><p>Most days. Returning to what the body learns through doing.</p></li>
          <li><h3 className="big">Trade.</h3><p>Decisions under uncertainty, with consequences I have to accept.</p></li>
          <li><h3 className="big"><a href="/work/">Build.</a></h3><p>Tools, systems, and imagined worlds. Making room for both use and play.</p><a id="map" href="/work/map-art/"><img src="/art/film/map-dither.png" width="560" height="560" alt="Map Art: Amsterdam and Los Angeles street drawings overlap, white and grey on black." /><span><b>Map Art</b>{" "}Places we have called home, and the histories that overlap through them.</span></a><div className="doors told"><a href="/work/kota/">KOTA</a><span>A restaurant phone call becomes a menu-verified kitchen ticket.</span><a href="/work/archon/">ARCHON</a><span>A multi-step task becomes a run across models, tools, and coding agents.</span></div></li>
          <li><h3 className="big"><a href="/notes/">Study.</a></h3><p>Philosophy, religion, and history. Reading sources, comparing interpretations, and writing through my own questions.</p><div className="doors"><a href="/notes/on-emotions/">On Emotions</a><a href="/notes/same-light/">We’re All Walking Toward the Same Light</a><a href="/notes/the-stranger/">The outsider’s truth</a></div></li>
        </ol>
        <div id="xiuS"><p className="title" lang="zh-Hant">修行</p><div className="brush" id="xiuM"></div><p className="gloss red" style={{ marginTop: "16px" }}><b lang="zh-Hans">修</b>{" "}xiū, to cultivate</p></div>
        <p className="gloss red phone"><b lang="zh-Hans">修</b>{" "}xiū, to cultivate</p>
      </section>
      <section className="wrap bridge"><p>Practice doesn’t make feelings go away.</p></section>
      <section className="hold" id="quote" aria-label="From On Emotions"><div><figure id="night">
        <blockquote>I’ve come to realize that emotions aren’t enemies. They’re simply parts of ourselves—just the parts that are more honest, less rehearsed.</blockquote>
        <figcaption>On Emotions, October 26, 2025. <a href="/notes/on-emotions/">Read the essay</a></figcaption>
      </figure></div></section>

      <section className="wrap" id="stop" aria-label="Measure">
        <span className="at" id="rules"></span><p className="bridge">I try to hear them, then choose.</p>
        <p className="small">Three reminders from my trading practice</p><p className="title" lang="zh-Hant">知止</p>
        <div className="rule"><p className="big" id="chase">Don’t chase.</p><svg data-wild="1" preserveAspectRatio="none" viewBox="0 0 1000 100" aria-hidden="true"></svg></div>
        <div className="rule"><p className="big" id="small">Stay small.</p><svg data-wild=".28" preserveAspectRatio="none" viewBox="0 0 1000 100" aria-hidden="true"></svg></div>
        <div className="rule"><p className="big" id="bored">Stay bored.{" "}<span className="brush" id="zhiStop" data-char="止"></span>{" "}<span className="gloss"><b lang="zh-Hans">止</b>{" "}zhǐ, to stop</span></p><svg data-wild="0" preserveAspectRatio="none" viewBox="0 0 1000 100" aria-hidden="true"></svg></div>
        <div className="say">
          <p>In trading, I use these reminders to keep risk bounded and notice when urgency begins to make the decision for me.</p>
          <p>Beyond trading, I keep asking: when does a rule help me see clearly, and when do I stop looking because I have a rule?</p>
        </div>
      </section>

      <section className="hold" id="juew" aria-label="What remains aware when the I falls quiet?"><span className="at" id="reason" style={{ top: "150svh" }}></span><div>
        <div id="dawn"></div>
        <p className="title" lang="zh-Hant">覺知</p>
        <svg id="ring" viewBox="-110 -110 220 220" aria-hidden="true"></svg>
        <div className="brush" id="jueM"></div>
        <p className="q" id="rem">What remains</p><p className="q" id="aw">aware</p>
        <p id="qui">when the “<span id="i">I</span>” falls quiet?</p>
        <p className="gloss"><b lang="zh-Hans">觉</b>{" "}jué, to become aware</p>
      </div></section>
      <section className="wrap" id="hear">
        <div className="say"><p>I keep asking what it means to live from that awareness.</p></div>
        {/* Old links to the ending (#dao) still land here. */}
        <span id="dao"></span><div id="again"><p>I want to meet the world<br /><em>with love.</em></p><span className="brush" data-char="爱"></span></div>
        {/* The sidebar was a sentence all along. */}
        <div id="verse">
          <p className="verse" lang="zh-Hant"><span>以覺成我</span><span>以我行愛</span><span>以身歷情</span><span>守靜觀復</span></p>
          <div>
            <p>Through awareness, become a self.</p><p>Through the self, live love.</p><p>Through the body, live what is felt.</p><p>Keep still, and watch the return.</p>
            <p className="gloss">Stillness and return, after Laozi, chapter 16</p>
          </div>
        </div>
        <div className="say"><p>If something here stays with you, I’d like to hear it.</p></div>
        <a className="big" id="write" href="mailto:dev@kumma.me">Write to me</a>
        <ul id="ways"><li><a href="/notes/">Writing</a></li><li><a href="/work/">Work</a></li><li><a href="https://x.com/Comma_9fie" rel="me">Follow</a></li></ul>
      </section>
      <footer><a href="/studies/">How it is drawn</a><span>© {new Date().getFullYear()} Kumma Wu, Los Angeles</span><span>Chapter characters written in Liu Jian Mao Cao and titles in Noto Serif HK (SIL Open Font License).</span></footer>
      <FilmRun />
    </div>
  );
}
