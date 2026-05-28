May 4, 2026

## Kyle / Justin \- Collab Time \- Transcript

### 00:00:00

**Kyle Mirro:** I know one example is for example you can talk to sales agent and ask it questions and it has its own agent context right so it has its own knowledge base whatever you might want to set up so you can be very specific you can't do that with a connected app so it's it's basically like not a conversational element it can just kind of push things to you but you could connect Slackbot potentially to it so like there's different pieces to get around it um there's no threading you know things like that but yeah anyway there's trade-offs to that that's part of what we need to all line on as a as a big team. Um, but also understand what those true trade-offs are. And I think there's been guidance around Salesforce that you cannot create your own new connected apps. Um, try not to create new agents. Like they're like very much doing the good work of like don't just every team run wild in Slack.

**Justin Carter:** Yeah. Well, that's good because certainly could happen.

**Kyle Mirro:** What you're

### 00:00:49

**Justin Carter:** Yeah, it could totally. And then all of a sudden it's like,

**Kyle Mirro:** describing.

**Justin Carter:** well, which of these apps from Salesforce is the one that I want for the thing that I

**Kyle Mirro:** Yep.

**Justin Carter:** bought?

**Kyle Mirro:** Yep. Yep. And it becomes a bit same problem that we've had.

**Justin Carter:** And your customer like throw their hands up and be like,

**Kyle Mirro:** Yeah.

**Justin Carter:** I'm done with this. And then we have no adoption.

**Kyle Mirro:** And then also the cross cloud issues, right? Like I think that was one of the things that's kind of interesting like if you have a sales agent but you're a marketer leveraging something like this, you then have a disconnect versus one holistic system of Salesforce.

**Justin Carter:** Yeah.

**Kyle Mirro:** Yeah.

**Justin Carter:** Yeah. Yeah. Yeah.

**Kyle Mirro:** Um,

**Justin Carter:** Like our customers don't like divided by our orgs.

**Kyle Mirro:** so you saw it's it we would

**Justin Carter:** So

**Kyle Mirro:** be building the same problems that we have in our CRM today here.

### 00:01:32

**Justin Carter:** Yes. Absolutely.

**Kyle Mirro:** Oh gosh, that's so frustrating.

**Justin Carter:** Yeah.

**Kyle Mirro:** So you saw the thing that I made on Friday last week. It was really just like a skeleton, right? It was like just get this thing standing and connected and it can push the things. My next steps were to be doing I think two things. One of them is to make sure that we have the right use cases in there, have the right MD files, which I actually don't know if there's real guidance on should we be grouping these together.

**Justin Carter:** Okay.

**Kyle Mirro:** Is it better to have separate MD files, but there's a few of them that we want to be able to have to help establish how this thing should work and then actually start working on the content and the delivery mechanisms that show up in Slack. So, basically what you started doing,

**Justin Carter:** Yeah.

**Kyle Mirro:** that was my idea to work on next.

**Justin Carter:** Yeah. Sorry. I like kind of jumped the gun there like playing around, but I was just like,

### 00:02:22

**Kyle Mirro:** You do not have to apologize for for exploring and trying to progress the

**Justin Carter:** does the do Yeah. I was like,

**Kyle Mirro:** experience.

**Justin Carter:** does this actually work? Like I have I'm skeptical if this is going to do what I expect it to do.

**Kyle Mirro:** Yep.

**Justin Carter:** But, you know,

**Kyle Mirro:** As you should.

**Justin Carter:** u Yeah. I mean,

**Kyle Mirro:** I have zero um feel like I'm married and have to like no let me figure that out or whatever it might be. I'm keeping this completely open.

**Justin Carter:** Yeah.

**Kyle Mirro:** The only downside might be like do we not want to step on each other's toes for pushing and pulling which is

**Justin Carter:** Yeah. So, I was thinking about that after like literally like right before you jumped on the calls like s\*\*\*,

**Kyle Mirro:** new.

**Justin Carter:** I made some changes locally, right, that are I mean they're probably like they're not major so we could just toss them but

**Kyle Mirro:** Uhhuh.

**Justin Carter:** like in future I think the way we will do it or what we need to do is when we start a something we say make a branch for blah whatever the thing

### 00:03:10

**Kyle Mirro:** Yep.

**Justin Carter:** is we're going to work on that way it'll like create a branch locally and Then you

**Kyle Mirro:** Uhhuh. Yep.

**Justin Carter:** could cuz because what'll happen is if you work in

**Kyle Mirro:** It'll override my work if I don't push

**Justin Carter:** well right it could override your work but it also just makes it like way complicated to do

**Kyle Mirro:** it.

**Justin Carter:** like um what do they call that like uh diff checking the diff between stuff like you can't you can't do it locally anymore

**Kyle Mirro:** Okay.

**Justin Carter:** because your master and the internet's master are not in sync any longer and they can't be

**Kyle Mirro:** Yep.

**Justin Carter:** with sync without conflicts.

**Kyle Mirro:** That's it.

**Justin Carter:** So what you do is you make a branch and you do your your stuff over here and while

**Kyle Mirro:** Mhm.

**Justin Carter:** that's going and then let's say my thing merges in to the main because of that from my

**Kyle Mirro:** Yep.

**Justin Carter:** branch and now you're like okay cool I need to merge my stuff in now that Justin's stuff is up there.

### 00:04:05

**Justin Carter:** So, I'm going to pull down the main and I'm going to do the conflict resolution if there is any locally because now you have like two pieces of code and it's easier to do the

**Kyle Mirro:** Yep. Mhm.

**Justin Carter:** diff and then you're like cool the diff's done merge your thing in and then push back

**Kyle Mirro:** Mhm.

**Justin Carter:** up. Um, and so that that's like the part I forgot to do this morning was to like make a branch for

**Kyle Mirro:** Yep.

**Justin Carter:** my own experimentations that I was doing right then.

**Kyle Mirro:** Uhhuh.

**Justin Carter:** such like so basically I'm just going to have to tell it like let's just pull master again and like wipe out any changes we have here.

**Kyle Mirro:** Well, why don't you push your changes because I haven't done anything new.

**Justin Carter:** Um

**Kyle Mirro:** It won't override anything since Friday.

**Justin Carter:** Oh, okay. I mean, nothing I did was like

**Kyle Mirro:** I'd like to I actually, if you don't mind,

**Justin Carter:** magical.

**Kyle Mirro:** I'd like to do it just so that we can do it right now and see how long it takes us for you to push and me to pull.

### 00:05:00

**Kyle Mirro:** Even though yours is a pull,

**Justin Carter:** Oh,

**Kyle Mirro:** mine's a

**Justin Carter:** okay. Yeah, sure. So, let's do that. So, I think it's uh Let me just double check that everything is What's it m is it mad about anything over

**Kyle Mirro:** push.

**Justin Carter:** here? Um, okay, that's fine. So, I think we can push it. So, let's do push to master quad in my

**Kyle Mirro:** And are you in cursor or claw?

**Justin Carter:** um NVS code.

**Kyle Mirro:** Yep.

**Justin Carter:** You like me? What? That's What do you mean? Where are we?

**Kyle Mirro:** Yep.

**Justin Carter:** Say we're not a get repo. What the hell are you talking about?

**Kyle Mirro:** I kind of have to like remind myself where I did what work again when I was in claw code. Like terminal

**Justin Carter:** Okay.

**Kyle Mirro:** Honestly,

**Justin Carter:** It wants me to really wants me to finish this environment file. I don't know why. Um, it's so

**Kyle Mirro:** it kept recommending I do that and I just I didn't and I wasn't really I didn't grasp at first fully why it wanted me to and then I understood afterwards.

### 00:06:20

**Kyle Mirro:** So, I mean,

**Justin Carter:** Yeah,

**Kyle Mirro:** I get it cuz then I was just retyping it all the

**Justin Carter:** let me let me try this. Oh, go. Yeah, right. So,

**Kyle Mirro:** time.

**Justin Carter:** this I'm like in the middle of like five things right here. So, let me see what's going on here. Uh changes. Let's see. Commit these changes. There are no Okay, cancel. Try it the other way. You don't have right access. What? Why? What do you mean I don't have right access? Hold on. Let me share my screen. Sorry.

**Kyle Mirro:** Yeah,

**Justin Carter:** Should have done that in the first place. You're just like Justin like flailing over there and I have no idea

**Kyle Mirro:** that's I mean I want to I'm

**Justin Carter:** why.

**Kyle Mirro:** interested.

**Justin Carter:** Yeah.

**Kyle Mirro:** I want to help.

**Justin Carter:** Yeah. No, I know. So, uh, let me just kind of get all this stuff in the order it was in. Um, and so basically this is telling me so I did some changes to the app file or the pi python file and then I added some code to like

### 00:07:26

**Kyle Mirro:** Mhm.

**Justin Carter:** get the pe get the list of folks that exist in the Slack or which I think this is why it wants all the environment data so that it can like use the Slackbot token here

**Kyle Mirro:** Yep.

**Justin Carter:** for example um because I was like oh well I want you to that whole DM thing I mentioned right a minute ago. You were like that's out of scope.

**Kyle Mirro:** Yep.

**Justin Carter:** In order for it to do that, it just needs to be able to like look at who is in the organization and then like that way it can trigger the right DM with the right person from whoever.

**Kyle Mirro:** Yep. It needs like the user ID and stuff.

**Justin Carter:** Yeah. Yeah.

**Kyle Mirro:** Yeah.

**Justin Carter:** So there's that. And then this is the use cases page where I was just updating what happens. Um, yeah, but right now it's telling me I don't have right access to the Slack agent experience, which is odd. I don't I don't know why it's telling me that.

### 00:08:26

**Justin Carter:** Like, this is where I pulled the code down into.

**Kyle Mirro:** You don't have right access.

**Justin Carter:** So,

**Kyle Mirro:** Maybe ask why. Wait,

**Justin Carter:** yeah.

**Kyle Mirro:** you don't have right access.

**Justin Carter:** Well, I can't ask it there, but maybe I can ask it over here. Maybe it's because the init. So, I need to initialize git. Maybe.

**Kyle Mirro:** Yeah, I guess at what level do you not have right access at Git? I assume.

**Justin Carter:** Yeah. So, let's do initialize. get is Yeah. Why'd you tell me I have to initialize it then? Jesus Christ. Okay. Done. Committed to master with Okay, fine. Apparently, you resolved it. Whatever you did.

**Kyle Mirro:** me.

**Justin Carter:** No, this thing you watch.

**Kyle Mirro:** Oh, yeah. Yeah.

**Justin Carter:** I guess that was that was your contribution.

**Kyle Mirro:** I didn't I just actually looked at

**Justin Carter:** You just had to be able to see it and then Yeah.

**Kyle Mirro:** you with it.

### 00:09:43

**Justin Carter:** Yeah. It's like that whole thing like where's the tape? And then all as the moment the person's like, "Let me help you find it." You find it. You're like, "Great, cool.

**Kyle Mirro:** story in my life with

**Justin Carter:** I'm glad I did." Yeah. All right. So, let's see here.

**Kyle Mirro:** anything.

**Justin Carter:** Can you let's open open the get up page. Can you do

**Kyle Mirro:** While this is happening, I was also talking to Tyler who said that like his kind of Slack approach like he's actually hooking up

**Justin Carter:** that?

**Kyle Mirro:** real things, which is kind of cool, but he's like he's it's not it's kind of hacky. So, he's happy to kind of line with the stuff that we're putting together.

**Justin Carter:** Okay.

**Kyle Mirro:** Um, what did he try doing actually push pushed? I can't remember. My brain's full already today. But anyway, yeah. So, I feel like it doesn't make sense for him to create his own separate prototype. Um, not that three cooks in one kitchen then get is an easy thing,

### 00:10:40

**Justin Carter:** Yeah.

**Kyle Mirro:** but if there's a way to align on a single thing to point to, I feel like that's

**Justin Carter:** Yeah. No, I agree. Okay. So,

**Kyle Mirro:** valuable.

**Justin Carter:** I think we're good. Let me see here. So, there's no poll requests. I think my code is in because it says I added stuff a minute ago.

**Kyle Mirro:** Okay.

**Justin Carter:** So now you should be able to from your side you could say uh pull down you know pull changes from origin

**Kyle Mirro:** I can I can say that right now.

**Justin Carter:** essentially is what yeah you should be able to say it now.

**Kyle Mirro:** Right.

**Justin Carter:** I can stop

**Kyle Mirro:** So,

**Justin Carter:** sharing.

**Kyle Mirro:** let's see what happens here. All right. Uh, get poll. This command requires approval. Do you want to proceed?

**Justin Carter:** Oh yeah,

**Kyle Mirro:** Yes.

**Justin Carter:** I told I had to like go through and be like, can you just stop asking me for permission for this stuff?

### 00:11:35

**Justin Carter:** Like, what do you need to make to make that a

**Kyle Mirro:** I feel like I I continue to do that.

**Justin Carter:** thing?

**Kyle Mirro:** It's always like one yes, two yes, and don't you don't ask anymore. I'm like two two

**Justin Carter:** Yeah. Like,

**Kyle Mirro:** two.

**Justin Carter:** stop asking me already. You're killing me right now. Oh, you're doing it from

**Kyle Mirro:** Yeah,

**Justin Carter:** terminal.

**Kyle Mirro:** I want to see pulled three commits ahead of your local branch. Changes include the app list Slack members which you just talked about.

**Justin Carter:** Yep,

**Kyle Mirro:** See,

**Justin Carter:** those are the

**Kyle Mirro:** can you

**Justin Carter:** changes.

**Kyle Mirro:** slide the change? So, like for example, if you're like, hey, I just pushed three things and next morning like, okay, let me go ahead and see what they were. Could I actually summarize what these things are? So, let's say it says I have a web chat escalation store near existing. So, a lot of these I don't fully understand because it's speaking to like specifically the things that you

### 00:12:32

**Justin Carter:** Oh yeah.

**Kyle Mirro:** changed.

**Justin Carter:** And I probably don't even know to this granularity of what I changed. Okay. So, this is like, you know, the joys of like, let's let the AI do it and then nobody actually knows what

**Kyle Mirro:** Yep.

**Justin Carter:** happened.

**Kyle Mirro:** Okay. I am super non techchnical. Just tell me in plain English what was changed.

**Justin Carter:** It'd be hilarious if it was like that was English, dude. You read

**Kyle Mirro:** Yeah, like that's as simple as I can get it.

**Justin Carter:** it.

**Kyle Mirro:** A new live web chat demo scenario. When someone clicks on a button to trigger web chat explation, a Slack message appears showing mock visitor. Yep.

**Justin Carter:** Yeah.

**Kyle Mirro:** D.

**Justin Carter:** Okay, that's

**Kyle Mirro:** Okay. Utility script to list Slack users. a small tool that fetches and displays everyone in your Slack workspace. Okay, so you able to grab everyone inside the Slack or right

**Justin Carter:** Yeah. Well, I was trying to see if it could even So,

### 00:13:25

**Kyle Mirro:** basically.

**Justin Carter:** when I asked it to get me a list, it I was like, "Give me a list of everybody who's in our Slack environment." Then it was like, "Oh, I have to make a thing." And it made a thing,

**Kyle Mirro:** Yep.

**Justin Carter:** but then it never I never used it after that because then it was like, "I need the environment tokens and all that stuff,

**Kyle Mirro:** Oh,

**Justin Carter:** which are not in there yet.

**Kyle Mirro:** interesting. I see. I see.

**Justin Carter:** So that part will be working still until we give it the environment

**Kyle Mirro:** And yep.

**Justin Carter:** tokens.

**Kyle Mirro:** So basically it won't know like specifically to message this person versus that person or something.

**Justin Carter:** Right?

**Kyle Mirro:** Um, front end

**Justin Carter:** The reason I wanted we could use an example where you know Justin is the

**Kyle Mirro:** wiring.

**Justin Carter:** account owner or something like that such that like a particular if there's an

**Kyle Mirro:** Yep.

**Justin Carter:** escalation related to a specific account we can actually tag the owner

**Kyle Mirro:** Yep.

### 00:14:15

**Kyle Mirro:** Yep. Run wire for the web chat scenario on the demo website button actually works. It shows the right error message. Cool. Okay. So like that's just like okay now that I understand what you did I pulled it so now I should have your changes locally for me. Is that how it works?

**Justin Carter:** Did it actually pull it?

**Kyle Mirro:** Uh when I

**Justin Carter:** Pull three changes include. Yeah. Okay. So then if you go to Let's see.

**Kyle Mirro:** exit

**Justin Carter:** Do you have the file? Let's see. There's a What's the name of list Slackmembers py? Yeah, you have it. It's right there on the Yeah, okay.

**Kyle Mirro:** Yep.

**Justin Carter:** That's what I was looking for because that's like the fully new file and I wanted to make that like you

**Kyle Mirro:** I see.

**Justin Carter:** can check that things come in by looking at the folder structure and if like

**Kyle Mirro:** Yep. It changes updates.

**Justin Carter:** oh there or whatever.

### 00:15:04

**Justin Carter:** Yeah,

**Kyle Mirro:** Yeah.

**Justin Carter:** cool. So you should have it now.

**Kyle Mirro:** Like like simple chat I think is a page we don't use anymore. I

**Justin Carter:** Yeah. Well, maybe we keep it for now.

**Kyle Mirro:** think.

**Justin Carter:** But what I was wondering, so as I was working on this earlier today and you know, we have like the use cases on the use cases page and maybe this is what I think you were alluding to earlier.

**Kyle Mirro:** Yep.

**Justin Carter:** Um, I wonder if we need like an MD file that is essentially for each use case. I want a separate MD file that defines what that use case does. um such that we have a way to like direct it to fix a specific thing without interfering with other things.

**Kyle Mirro:** Let's see. Um, so the dot the MD file

**Justin Carter:** Oh yeah.

**Kyle Mirro:** strategy is to have I think one for escalations, which actually I think could just be Tyler's PRD, right? I feel like he already has a ton of work about escalations,

### 00:16:08

**Justin Carter:** Okay.

**Kyle Mirro:** priority, things like that. So, I think we can have one that looks at this that basically says like when to escalate. Um, we could have another that talks about I was thinking about how to specifically structure

**Justin Carter:** Okay.

**Kyle Mirro:** messages and maybe that's what you're kind of describing

**Justin Carter:** Mhm.

**Kyle Mirro:** now.

**Justin Carter:** Yeah, maybe that. Well, yeah. I guess the way I was thinking about it was if we go to like up in the Figma like to one of any of the use cases really that we have listed. Um like like yeah so lead enrollment here.

**Kyle Mirro:** Let's just choose whatever this one is. Yep.

**Justin Carter:** So one use case would be lead enrollment through a multi a list view. Okay, great. So then like what does that mean?

**Kyle Mirro:** Mhm.

**Justin Carter:** And then we define like what that interaction is or what we our intention is behind it. And then anyway, the one I was thinking that might be valuable in a way for us to like not like if I was to work on one use case and you were to work on another, they don't exist in the same file.

### 00:17:16

**Justin Carter:** So there's no conflicts to be

**Kyle Mirro:** Yeah,

**Justin Carter:** resolved.

**Kyle Mirro:** I this is where it gets really interesting like what is in an MD file versus just in the code itself and then what constitutes as an individual MD file versus like a shared

**Justin Carter:** Mhm.

**Kyle Mirro:** MD file. And I think for example, anytime that we send an email, it should pull up, you know, the same model, for example, that's used in

**Justin Carter:** Yeah. Okay. Yeah, that's fair. That's a valid point, too.

**Kyle Mirro:** Slack.

**Justin Carter:** Yeah. I I'm trying to think of like what is the right granularity from an architectural standpoint such that we don't because what I'm worried about is like so we have an MD file that is like all escalations, right? all types of escalations and Tyler's working

**Kyle Mirro:** Mhm.

**Justin Carter:** on one example and then you start working on a different one, right? And you guys that you were going to work on those different ones,

**Kyle Mirro:** Mhm.

**Justin Carter:** right? But because the changes you're making are happening in the same location, like in the same file,

### 00:18:17

**Kyle Mirro:** Yeah.

**Justin Carter:** uh the now Tyler may add like 40 lines to that file, you know, and then you added another 40 lines,

**Kyle Mirro:** Yep.

**Justin Carter:** but where you added the 40 lines technically is in the same position because you're both working from the file before it had either. Um,

**Kyle Mirro:** Yeah.

**Justin Carter:** and then there's just maybe there's a little bit more conflict resolution there.

**Kyle Mirro:** No, you're totally right. I mean,

**Justin Carter:** Um,

**Kyle Mirro:** that that is a real world and a problem we're about to bump up

**Justin Carter:** yeah, I know. I was trying to think like how can we maybe mitigate some of that,

**Kyle Mirro:** against.

**Justin Carter:** but I think the branching is a big part of it. So maybe that's less of an issue. And it I mean AI might have be able to help us reconcile like this code is different from my code so let's keep it right you know.

**Kyle Mirro:** Or maybe there's at least big buckets like I imagine I don't know like I'm just trying to think

### 00:19:06

**Justin Carter:** Yeah. Okay. Perhaps there's

**Kyle Mirro:** like is is use cases live and async just be able to send a notification and the message

**Justin Carter:** that.

**Kyle Mirro:** structure maybe that's one thing. Send respond to emails that could be another. Whispering could be another.

**Justin Carter:** Mhm.

**Kyle Mirro:** Trying to think like we could still have a list of 15 of these. I'm not really sure, but I'm just wondering if there's a way to at least look at and say like, well, these three are related to each other, so maybe it doesn't require a separate thing. And hey,

**Justin Carter:** Yeah. Okay.

**Kyle Mirro:** today I'm working escalations.

**Justin Carter:** Like topically.

**Kyle Mirro:** You're working Yeah.

**Justin Carter:** Yeah.

**Kyle Mirro:** Um,

**Justin Carter:** Yeah. Let

**Kyle Mirro:** I don't know if there's general like app versus uh agent uh

**Justin Carter:** me

**Kyle Mirro:** general rules.

**Justin Carter:** Yeah. So another one would be like high intent signals.

**Kyle Mirro:** I don't Yes.

**Justin Carter:** The interesting part about high intent signals is we don't have a today view in our environment which is how like we've initially illustrated that.

### 00:19:57

**Kyle Mirro:** Yep. Which is why I was worried about using a real Slack word for this.

**Justin Carter:** But then that made me Yeah. But the other part I was kind of interested in is like okay well not every customer

**Kyle Mirro:** Yeah.

**Justin Carter:** is going to have a today view anyways at least yet.

**Kyle Mirro:** Mhm.

**Justin Carter:** So should we also have a solution for when there is no today view for high intent? Like what what do we do then? Do we even have a slack solution if if there is no today view?

**Kyle Mirro:** Yeah, I mean, oh man, this is so annoying because it's it's true.

**Justin Carter:** Um

**Kyle Mirro:** Like the the solutions I've been thinking through have the same dynamic, right? It's you have a solution if you don't have view, for example, an escalated email, but let's just say four come in overnight. Now those would be for messages that you might receive but a today view might say hey you actually have four outstanding inbound you know emails to reply to and that could be one workflow from today view but it's not reliant on it that it's just optimizing the

### 00:20:57

**Justin Carter:** Right. Yeah, exactly.

**Kyle Mirro:** experience

**Justin Carter:** So it's like how do I get it like maybe because one thing I know I was playing with Slack but in our environment um and I asked it why why do I oh I guess oh history here we go and then I asked it about the today view and it was like no I don't have one but I can help you prioritize activities address recent notifications like stuff like that I was like okay maybe there's something there like where if I if I ask Slackbot what I should focus on today because I don't have a today view,

**Kyle Mirro:** Yep.

**Justin Carter:** can it then filter those those pieces of information in without the today view? Like, oh, you have these four emails that came in last night that you should respond to,

**Kyle Mirro:** Mhm.

**Justin Carter:** right? Um anyway, I mean that that sort of behavior could be applied to any of potentially any of these use

**Kyle Mirro:** Yep.

**Justin Carter:** cases when today is not

**Kyle Mirro:** Yep.

**Justin Carter:** available.

### 00:22:03

**Kyle Mirro:** Yep. Which makes me wonder if Flagbot needs some MD file like it's it's

**Justin Carter:** Yeah, maybe. So

**Kyle Mirro:** pulled from other MD files,

**Justin Carter:** maybe

**Kyle Mirro:** but it's also structured responses like rules to follow potentially.

**Justin Carter:** and now how you're just saying like make an MD when you're asking for it to do make an MD file you're just like make an MD file that does this or it covers this topic and these are the conditions I care about

**Kyle Mirro:** I think so.

**Justin Carter:** like oh I thought maybe you've made some so I was asking

**Kyle Mirro:** Oh, no, no, not yet. What I was thinking like that's what I wanted to do today is like for example when I'm looking through all my escalation use cases and there is a ton of overlap by design on how they look and feel behave. I didn't want to necessarily create net new like hey create me 15 different states. I was hoping to have one MD file that communicates for example like the structure behind this um when do we use something like this versus when do we update to a state like you know this for example.

### 00:23:04

**Kyle Mirro:** So I'm kind of listing out all the escalation nuances and it's almost like a table. So it's like if escalation has been accepted you show this line with this button etc. you know that has this behavior. That was the idea.

**Justin Carter:** Yeah.

**Kyle Mirro:** So like anytime then we then use the the use case page and says okay it's pushing to this state and then

**Justin Carter:** Okay.

**Kyle Mirro:** 60 seconds go by use the MD file to say okay after 60 seconds it's supposed to go to the expired state. So show this.

**Justin Carter:** Okay, maybe here's a here's maybe a different way we could slice it or idea.

**Kyle Mirro:** Uh

**Justin Carter:** What if we told the AI that like we just gave it all the use cases that we're aware of?

**Kyle Mirro:** yep.

**Justin Carter:** We say these are all the use cases we need to build to add all these use cases to our use cases page in a tile for each and then so that's a

**Kyle Mirro:** Uhhuh.

**Justin Carter:** starting point and then uh mark any that have like work in progress but have no backend behind them with like a work in progress tag so that we can like basically that way we could push that up and the website will essentially represent all the use cases that we plan to cover at some point or another, right?

### 00:24:21

**Kyle Mirro:** Yep.

**Justin Carter:** Um, and then we can start like picking from that page and being like, "Okay, I'm going to work on this one and I'm going to make a branch and I'm going to focus on that and do it and and then and those can link to either our Slack or our uh hosted Slack environment that like you know so we can do custom stuff um and get it today view etc. Does that make sense?

**Kyle Mirro:** It does. Wait, say the last part again.

**Justin Carter:** So like each of those use case tiles on our on the website will be able to point

**Kyle Mirro:** Yep.

**Justin Carter:** to either the Slack or that we already have or the other Slack environment. And so you won't have to the landing the starting point for all use cases is the site but whether it goes to our Slack or whether it goes to a separate Slack environment so that we can like do other stuff like the website doesn't care. we just tell it that as part of the use case like you need to go to this place for this particular use case you know um so that way when we share

### 00:25:30

**Kyle Mirro:** Yep. Yeah.

**Justin Carter:** it to everyone they can essentially start from like one it's like a you know hub and spoke model like we have one hub that they go to and they can get to everything they

**Kyle Mirro:** Yep.

**Justin Carter:** need

**Kyle Mirro:** Yeah. like these are not necessarily the right words,

**Justin Carter:** include a link to our you check out our Figma file here like at the bottom or

**Kyle Mirro:** but yeah, in a world um we probably would have this

**Justin Carter:** something.

**Kyle Mirro:** open in guided config since Johnny's already done some prototyping there. We still have the web chat experience here. We wouldn't have an email. I think we're just saying that we would just focus on live web chat because that's that's the interm

**Justin Carter:** Uhhuh.

**Kyle Mirro:** right between this use cases page and slack would be like all the live runtime experiences but I think we're saying right now like let's not focus and prioritize those things let's just understand the slack experience right

**Justin Carter:** Yeah, I think so. I mean, for the moment with the live web chat one,

### 00:26:35

**Kyle Mirro:** Okay.

**Justin Carter:** when a user accepts it, we could have it just open a page on our website that is like to be connected to a Salesforce

**Kyle Mirro:** Yeah. Prius is going to be working on Omni and I,

**Justin Carter:** or

**Kyle Mirro:** as bonus material, I said if we can get a prototype of Omni, like that's what we would hook up to, but not a requirement. Not not P 0\.

**Justin Carter:** Okay. Yeah. But I mean in the mean in the meantime like we could send a message or whatever in the experience that says like this would have opened just you know Salesforce or to

**Kyle Mirro:** Yep. I'm sure we can create like a really simple dumb one or something. So, create a tile per use case and our use cases page.

**Justin Carter:** yeah

**Kyle Mirro:** So, do we have all the use cases listed out? I guess outside of what's in this thing where here's all these

**Justin Carter:** I think uh not on the Oh my god my screen just went way dark because I walked inside but Um, I don't think we have them all listed anywhere else.

### 00:27:39

**Kyle Mirro:** I wonder if we should I kind of like the priorities too,

**Justin Carter:** Yeah.

**Kyle Mirro:** but basically are we trying to translate everything in Figma into this thing? You know, do we want to put prioritization for example as part of this?

**Justin Carter:** Yeah.

**Kyle Mirro:** And there's value in doing so.

**Justin Carter:** kind of want to partially because like if we end up sharing it to you know like say Chris Bill meer right and then he's like

**Kyle Mirro:** Yep.

**Justin Carter:** this should not be a P1 this should be a P 0 and this P 0 should be a P2 you know or something like that right that'd be pretty interesting

**Kyle Mirro:** Yeah. I wonder if the system having the knowledge of our priorities changes anything. You know, it's like I'm not sure.

**Justin Carter:** I don't know.

**Kyle Mirro:** I don't know yet.

**Justin Carter:** Yeah.

**Kyle Mirro:** I'm

**Justin Carter:** So, I guess if we give it um So, let me I had that one PRD from from

**Kyle Mirro:** just

**Justin Carter:** uh Tyler that I got the use cases from for me.

### 00:28:42

**Kyle Mirro:** Mhm.

**Justin Carter:** So maybe what we do is we just like give you know the the site or you know Claude the PRD and be like pull out all the use cases in priority order and make those the tiles on the use cases page

**Kyle Mirro:** I think they're kind of spread across though, aren't they? Like I think we might know them better than the purities.

**Justin Carter:** across a couple PRDs. Yeah.

**Kyle Mirro:** I think

**Justin Carter:** But then you'd be like, "Okay, now for this PRD,

**Kyle Mirro:** so.

**Justin Carter:** add these use cases in again in priority order.

**Kyle Mirro:** I could. So you think you do that instead of like like right now just like listing each use case.

**Justin Carter:** Well, we can do that, too. I think either way works. Um, and if we do want to end up adding priority,

**Kyle Mirro:** Yeah.

**Justin Carter:** that's one way to get priority in there with maybe minimal effort."

**Kyle Mirro:** I see.

**Justin Carter:** Um,

**Kyle Mirro:** I see. We can try.

**Justin Carter:** because otherwise, yeah.

### 00:29:35

**Justin Carter:** Anyway, let's just list them all.

**Kyle Mirro:** I

**Justin Carter:** like we just need to get it as a blank list and then so let me read I can read stuff to you while you

**Kyle Mirro:** Okay,

**Justin Carter:** type that's help um or we can just

**Kyle Mirro:** let's do it that way.

**Justin Carter:** like copy paste what where did my sorry I lost you there we

**Kyle Mirro:** Yeah.

**Justin Carter:** go um all right so starting off high intent signal alerts um and that

**Kyle Mirro:** Uhhuh.

**Justin Carter:** includes as a subsection of those. It's like positive reply, pricing page visits, or links clicked. So, and we can reformat this once we're done if we need to.

**Kyle Mirro:** Yeah, I don't Hey, we might not need to usually understand subullets pretty well.

**Justin Carter:** Okay.

**Kyle Mirro:** Uh, positive reply,

**Justin Carter:** Okay.

**Kyle Mirro:** pricing page, visits, and what was the other one?

**Justin Carter:** Linked click or link clicked blah blah.

**Kyle Mirro:** Link clicked.

**Justin Carter:** Okay.

**Kyle Mirro:** Yep.

**Justin Carter:** Then the next use case is lead enrollment. So under that we have single and then uh that could be with Slackbot.

### 00:30:43

**Justin Carter:** So you could have single be another category and then like with Slackbot as like a sub of that even because there's a couple of singles is all what I'm trying to point out

**Kyle Mirro:** Oh,

**Justin Carter:** here.

**Kyle Mirro:** okay.

**Justin Carter:** U so with Slackbot and then from record Uh, okay. And then now we're to bulk lead enrollment or multi, whatever,

**Kyle Mirro:** Oh, so this is a So this is actually a brand new one.

**Justin Carter:** whichever way.

**Kyle Mirro:** Then it'll be like this.

**Justin Carter:** Oh, no. This would be Well, that's why I said like l lead enrollment single bulk and then you see what I'm

**Kyle Mirro:** Uh let's see.

**Justin Carter:** saying?

**Kyle Mirro:** Yeah.

**Justin Carter:** Yeah. No, no problem, man.

**Kyle Mirro:** Okay.

**Justin Carter:** Um and then underneath bulk would be like with Slackbot. Um and then let's see there was another ones like data query.

**Kyle Mirro:** from

**Justin Carter:** I don't I don't uh yeah there's so there's from list

**Kyle Mirro:** list

**Justin Carter:** view uh but there's also like a data query one.

### 00:31:51

**Justin Carter:** So this would be like the example for that is uh all leads in California with a score of greater than 70 for example.

**Kyle Mirro:** Yeah, like this is kind of interesting because lead enrollment you can do. I think lead would all have to be with a fake Slack word, not a real one,

**Justin Carter:** Yeah.

**Kyle Mirro:** but like this one could be real. Like I don't know if we need to note it here,

**Justin Carter:** No,

**Kyle Mirro:** but yeah.

**Justin Carter:** we probably don't need to note it here yet, I guess. Um, okay, cool. So, then we have agent approvals. So, this is SD.

**Kyle Mirro:** Honestly, it's even helpful right now just listening out these cases and talking about them.

**Justin Carter:** I'm just going to Yeah.

**Kyle Mirro:** So, it's a good

**Justin Carter:** Yeah. Fair enough.

**Kyle Mirro:** exercise.

**Justin Carter:** So this what this means at least from what I got is uh SDR approves, rejects or modifies an agent proposed action directly in

**Kyle Mirro:** Okay. So seller can provide

### 00:32:49

**Justin Carter:** Slack.

**Kyle Mirro:** uh super seller can supervise tell me if this is misspeaking but super seller can supervise agent I just want to make sure that

**Justin Carter:** Mhm. Super loud.

**Kyle Mirro:** this want I'll just put the plain English

**Justin Carter:** Yeah.

**Kyle Mirro:** seller seller can approve or reject agent initiated actions or agent

**Justin Carter:** Yeah. So, I guess it'd be like Yeah,

**Kyle Mirro:** requests.

**Justin Carter:** I think that's pretty close. The only thing I'm getting hung up on from a word standout point is uh agent proposed action. So this is like an agent is recommending you do something.

**Kyle Mirro:** Uh, better. Yep.

**Justin Carter:** So maybe it's like agent recommendations or agent proposed actions. Anyway, I think that's like a little bit of a nuance there is

**Kyle Mirro:** Yeah. No,

**Justin Carter:** all

**Kyle Mirro:** there's I I I updated that which also makes me wi wonder if we can have a use case for whisper and what do we call that one? That was agent approvals. Both are following a pattern where it's basically like, hey, I'm going to push this thing to you.

### 00:34:12

**Kyle Mirro:** You human give me input whether it's an action approval message. Just wonder if there's something between us and

**Justin Carter:** Ah, yeah. I wonder if there there's probably some overlap there. The whisper one to me,

**Kyle Mirro:** approvals.

**Justin Carter:** I guess the the nuance I could see there that's different is standard agent approval might be as simple as like, is it okay for me to send this email for you? Right?

**Kyle Mirro:** Yep.

**Justin Carter:** Whereas like a whisper might be it could be as simple as like can I give this customer a 15% discount instead of my limit of 10, right?

**Kyle Mirro:** Yeah.

**Justin Carter:** Um which would be a quick action related to a whisper. But another one might be like I'm literally just watching this agent and that person go back

**Kyle Mirro:** Mhm.

**Justin Carter:** and forth in a chat and I'm seeing like the direction there and I'm preemptively saying like you can do this or do this instead before it even asks for my permission.

**Kyle Mirro:** Yep. I like that. That's a good nuance.

### 00:35:11

**Justin Carter:** Right.

**Kyle Mirro:** I just added that here where whisper I think agent needs guidance which is similar to the agent approval but also initiated guidance is a separate workflow.

**Justin Carter:** Right.

**Kyle Mirro:** So totally.

**Justin Carter:** I imagine you'd be like in you'd be watching the chat in that point.

**Kyle Mirro:** Yep. While monitoring the conversation.

**Justin Carter:** Yeah.

**Kyle Mirro:** Yeah.

**Justin Carter:** Yeah. Yeah. And now like the the chances of that happening are probably become slimmer as you more trust with the tool. But uh anyway, that's just one thought I had. So the other one,

**Kyle Mirro:** Mhm.

**Justin Carter:** this next one, which I think I wonder if it's a duplicate, but approval workflows. So this is agent request seller approval for configured actions email sends discounts cadence enrollment with

**Kyle Mirro:** Is this a sub under agent approval?

**Justin Carter:** track that's it's not technically in the way it was put in the PRD but it sounds so

**Kyle Mirro:** All right,

**Justin Carter:** similar uh yeah so like the description is agent

**Kyle Mirro:** let's see.

### 00:36:12

**Kyle Mirro:** Say it again. Yeah, we'll just see what

**Justin Carter:** requests seller approve approval for configured action s email like

**Kyle Mirro:** happens.

**Justin Carter:** in parenthesis email sends, discounts, cadence, enrollment with tracking logged back to Salesforce.

**Kyle Mirro:** Oh, okay. So, this sounds actually like the back end. That's all right.

**Justin Carter:** Yeah, maybe it is the back

**Kyle Mirro:** Yeah, it sounds like do all these things,

**Justin Carter:** end.

**Kyle Mirro:** but also we need a back. We need the back end to actually log all these things. That's fine.

**Justin Carter:** It's like logging in Salesforce. Yeah.

**Kyle Mirro:** Okay.

**Justin Carter:** Is it? Okay. Okay. So then the next one, uh, conversational agent modification. Thread a reply on a notification to instruct the agent to adjust a draft in natural language.

**Kyle Mirro:** Okay, let's title that one differently

**Justin Carter:** Yeah.

**Kyle Mirro:** then.

**Justin Carter:** Yeah. The conversational agent modification. Yeah. That's like a weirdass name. Um, what would that be?

### 00:37:15

**Kyle Mirro:** The ability to change say the the sub chord again.

**Justin Carter:** So the subp part is thread a reply on a notification to instruct the agent to adjust a draft in natural language. So, I guess like a scenario to me would be here's like five

**Kyle Mirro:** Okay.

**Justin Carter:** draft emails for five leads that are different people and lead two I want you to make some changes on. But instead of me just saying for lead two do blah at the end of the chat, I open a thread on that email and then give it the command threaded to the object. Does that make sense? So, it's like thread replies basically, which I don't think you can do with

**Kyle Mirro:** Yeah,

**Justin Carter:** Slackbot

**Kyle Mirro:** I'm trying to think is like seller can provide input on AI message drafts or list of leads via thread replies. Is that speak it correctly?

**Justin Carter:** seller input AI message,

**Kyle Mirro:** Is that speak it

**Justin Carter:** right? Yeah, I think that I mean that's like a Yeah,

**Kyle Mirro:** correctly?

### 00:38:21

**Justin Carter:** that's they didn't provide any scenarios, but like that's kind of Yeah.

**Kyle Mirro:** Yeah. Well, at least we'll have something to capture. We can always, like I said, Yeah. We can always go back to these things.

**Justin Carter:** Yeah. Okay.

**Kyle Mirro:** Okay.

**Justin Carter:** And then mobile parody all P zeros in

**Kyle Mirro:** Yep.

**Justin Carter:** mobile that's like the

**Kyle Mirro:** This to me speaks like uh

**Justin Carter:** technical stuff needs to Yeah. Yeah. Yeah. Yeah. Yeah. Can it work mobile? I mean, I think anything we do in the like native Slack or environment will automatically work, which is wonderful. Um, but yeah. Okay.

**Kyle Mirro:** Yep.

**Justin Carter:** And then Okay. So, now we're into my P2s, which are conversational agent whisper, which and then that's instruct the agent via thread to modify a specific draft action using free form language.

**Kyle Mirro:** Wait, these are P1's. Is that P2s?

**Justin Carter:** These are P2s. Yeah.

**Kyle Mirro:** So, the other ones are P1's.

### 00:39:21

**Kyle Mirro:** I don't know.

**Justin Carter:** Uh,

**Kyle Mirro:** Sometimes P 0\.

**Justin Carter:** oh, I forgot to tell you where the P 0 P1's are. So, I can go back one second. So,

**Kyle Mirro:** Okay.

**Justin Carter:** above because also I kind of skipped down because lead enrollment is in P1's and P2s or P 0 and P1's, sorry,

**Kyle Mirro:** Sure. No worries.

**Justin Carter:** because like topically they made sense to go together because they're all lead enrollment based.

**Kyle Mirro:** Yep.

**Justin Carter:** Um, so let's we can we don't have to do that if we don't want to,

**Kyle Mirro:** Yep.

**Justin Carter:** I guess. But agent approvals is where or approval workflows is where um P1 started for me.

**Kyle Mirro:** We can always adjust this. I think you're right.

**Justin Carter:** Yeah.

**Kyle Mirro:** All right. So,

**Justin Carter:** Yeah.

**Kyle Mirro:** the P2s

**Justin Carter:** Yeah. So then we got conver. So this is the conversational agent whisper or whisper basically probably is what you want to have. I think it's very much similar to what yours is.

### 00:40:13

**Justin Carter:** So it says, "Instruct the agent via thread to modify a specific draft or action using free form language.

**Kyle Mirro:** Uh, I'll just put agent needs guidance via natural. Yeah. Okay. Guidance to the AI agent model conversation. Yeah. So, it's kind of interesting because like if conversation's not happening in Slack, you know, could be even a voice call for example,

**Justin Carter:** Mhm.

**Kyle Mirro:** the whisper could be happening outside of Slack. But it's interesting.

**Justin Carter:** Yeah. The the a voice call and then you being able to like do some kind of whisper to

**Kyle Mirro:** Yeah.

**Justin Carter:** that would be interesting. And like the speed at which you would need to respond would be like very high.

**Kyle Mirro:** Yeah.

**Justin Carter:** Um yeah because like maybe it can like close caption in real time but but sometimes that's

**Kyle Mirro:** Probably not is my guess.

**Justin Carter:** not okay.

**Kyle Mirro:** You're

**Justin Carter:** So then the next one is agent memory.

**Kyle Mirro:** right

**Justin Carter:** I don't really think that's a use case.

### 00:41:26

**Justin Carter:** That's like something you would put a experience around.

**Kyle Mirro:** principles. So you said agent memory. Uh, I know this is a big one, but speak more to this one if you have any more context on

**Justin Carter:** Yeah. So let's say agent remembers seller preferences across threads.

**Kyle Mirro:** it.

**Justin Carter:** Seller can instruct agent to stop sending certain uh notifications or skip approval or trusted as a actions. So this this feels like personalization like

**Kyle Mirro:** I I

**Justin Carter:** Yeah.

**Kyle Mirro:** members actions.

**Justin Carter:** Yeah.

**Kyle Mirro:** Uh like a message preferences,

**Justin Carter:** Yeah.

**Kyle Mirro:** maybe

**Justin Carter:** Me message preferences. What? Um let's see.

**Kyle Mirro:** when to notify

**Justin Carter:** Yeah. When to notify what else? Yeah, that's pretty much it. It's basically like Yeah. Uh, okay. Then the we're into the 2B prioritized, which is your stuff. So,

**Kyle Mirro:** Yep.

**Justin Carter:** there's live escalation

**Kyle Mirro:** So that is a P

**Justin Carter:** notifications.

**Kyle Mirro:** 0 escalation notifications escalation and this would be for I don't

### 00:42:59

**Justin Carter:** There's no description here for me on this

**Kyle Mirro:** know could yeah I'm trying to think what would be helpful to put here I guess this would be send a note ification

**Justin Carter:** one.

**Kyle Mirro:** underification to be accepted under an SLA if yes.

**Justin Carter:** Yeah.

**Kyle Mirro:** Uh is broadcast a separate one called out?

**Justin Carter:** Let me see here. Yeah,

**Kyle Mirro:** I think it should be.

**Justin Carter:** Q broadcasting.

**Kyle Mirro:** Yeah.

**Justin Carter:** Is that the one you mean?

**Kyle Mirro:** Yep. Yep.

**Justin Carter:** Okay. Yeah, it's called out separately. The next one is um email escalation notification too.

**Kyle Mirro:** Basication notification this one send. So the only difference here is send a notification to be replied to or accepted or applied to be accepted or replied to in Slack. Okay, that is the one where they have a already have a standing uh precedent for emails in Slack.

**Justin Carter:** pattern we can yeah okay the following one after that and this I think applies to actually both live and potentially the email but uh

### 00:44:38

**Kyle Mirro:** Uhhuh.

**Justin Carter:** expired or completed escalations

**Kyle Mirro:** Oh, cool. He added that. So, this is where I was put uh I can't remember if I added it.

**Justin Carter:** He added to our Figma reading it from the Figma file.

**Kyle Mirro:** There we go.

**Justin Carter:** The not the PRD.

**Kyle Mirro:** Wait, what?

**Justin Carter:** I'm reading from our Figma file like above

**Kyle Mirro:** Oh. Oh, I thought you were reading the the use the what he put in the PRD.

**Justin Carter:** you.

**Kyle Mirro:** Yeah, I think it I mean this is kind of like a state, right? Is it a use case? Uh

**Justin Carter:** Yeah, I feel like it it like needs to be represented especially in the live one like what

**Kyle Mirro:** I wonder if Yeah, I'm wondering if it's a sub bullet.

**Justin Carter:** happens

**Kyle Mirro:** Update state based on condition i.e.

**Justin Carter:** or accepted.

**Kyle Mirro:** uh expired,

**Justin Carter:** Yeah,

**Kyle Mirro:** completed in session, something like

**Justin Carter:** because one thing I was thinking like if um if I click to accept it,

### 00:45:36

**Kyle Mirro:** that.

**Justin Carter:** right, the buttons go away. Sure. Right. like I can't accept it anymore.

**Kyle Mirro:** Yes.

**Justin Carter:** But you should be able to see that like oh Justin accepted it,

**Kyle Mirro:** Yep.

**Justin Carter:** right? Like I should also say like who accepted it.

**Kyle Mirro:** I think yes remember doing that. Yeah, like escalated web chat was accepted by Alex. Yeah.

**Justin Carter:** Okay,

**Kyle Mirro:** Um obviously still need to figure out the content strategy here because I'm like replicating it here

**Justin Carter:** cool.

**Kyle Mirro:** and also replicating that's in session should be a whole bunch of things there but yes uh I give you that sentiment totally.

**Justin Carter:** Yeah. Okay. Cool. And then let's see.

**Kyle Mirro:** Um,

**Justin Carter:** So then there's soft escalation after Q broadcast.

**Kyle Mirro:** say that again. Oh,

**Justin Carter:** So soft that's after.

**Kyle Mirro:** soft escalation.

**Justin Carter:** Yeah.

**Kyle Mirro:** This might be a This one might be a P one.

**Justin Carter:** Doesn't matter where I guess.

### 00:46:34

**Justin Carter:** I wonder if escalations.

**Kyle Mirro:** Soft escalation.

**Justin Carter:** What is a soft escalation?

**Kyle Mirro:** So,

**Justin Carter:** Can you give me an example of

**Kyle Mirro:** a soft escalation is optimizing the experience around return leads. So, a brand new net lead, we know nothing about them, right?

**Justin Carter:** one?

**Kyle Mirro:** we don't know their history, what they're interested in, if they're qualified, etc. If somebody comes back onto a web chat and we have their cookies, or if somebody calls in and we have their phone number that matches a lead, for example, when these people come through, they're seen as much more important. So, the idea here is, "Hey, Justin, you know that lead that you've been working with?" Well, right now, they're actually having a conversation with the web chat agent. You might want to monitor this. It's a way for you to be a have more time to ramp up and be aware of the situation. So it's not like hey that lead has an escalation they want to speak to somebody. Um, and B gives you context on lead activity.

### 00:47:22

**Kyle Mirro:** So you can understand like, hey, actually they're on this page looking at this thing right now. That's perfect. That's why I plan on selling them next week, you know,

**Justin Carter:** Yeah.

**Kyle Mirro:** whatever it might be. So it's not a hard escalation where you have to accept something under an SLA. It is more a passive notification to be aware of. So like send what that really means send a

**Justin Carter:** Okay.

**Kyle Mirro:** passive notification like maybe you don't at mention sell. I'm not sure what that is yet. send us a notification that

**Justin Carter:** Yeah. Like how do how do you do a passive such that they will know that there's

**Kyle Mirro:** there will be aware but not disrupted by

**Justin Carter:** enough but not like distract from their task that they're whatever they're doing right now.

**Kyle Mirro:** Yeah.

**Justin Carter:** But That's a that's going to be a really delicate balance in this process

**Kyle Mirro:** Yeah.

**Justin Carter:** for all of

**Kyle Mirro:** And this might be one of the things where it's like you know what that doesn't make the cut like this becomes noise.

### 00:48:07

**Justin Carter:** these.

**Kyle Mirro:** Um, but I we've spoken to or 62 like there's there's appetite for this.

**Justin Carter:** Yeah.

**Kyle Mirro:** Like if there's a known lead engaging in materials like and you have an opportunity to be part of that conversation like that's huge. So we'll see where that

**Justin Carter:** Yeah, I could see where like I have like a few minutes of downtime,

**Kyle Mirro:** goes.

**Justin Carter:** you know, between whatever task I'm doing and like, oh, this happens to come in. Let me just take a quick look at that and then I can maybe I just that becomes my new thing I

**Kyle Mirro:** Yep. Yep.

**Justin Carter:** focus on for the next x amount of time. Yeah.

**Kyle Mirro:** which is also like the difference in behaviors between BDRs and AEES, right? Like there's a world where they might become one type of persona, but a BDR that is responsible for converting leads and you get a warm lead back,

**Justin Carter:** Mhm.

**Kyle Mirro:** like that's huge, but it's also um this is where there's overlap with your first one,

**Justin Carter:** Yeah.

### 00:49:00

**Kyle Mirro:** right? Like high intent signal alerts, which is like if they're clicking on these things, like that's that's great.

**Justin Carter:** Yeah. These feel that's what I was also thinking. I was like these also seem like soft escalations.

**Kyle Mirro:** Is there a lead record for these? Actually, it's kind of interesting. Like this, there has to be some type of record associated to who's doing this,

**Justin Carter:** Yeah, you have to have some way of knowing like,

**Kyle Mirro:** right?

**Justin Carter:** yeah, there was a positive reply from so and so to the email you sent or that that person that we is a lead already is currently sitting on our pricing page, right? um or they click that email or that link in the email to go view those products, you know, that kind of thing.

**Kyle Mirro:** Yep. So,

**Justin Carter:** Like they feel like soft like they they all seem like soft

**Kyle Mirro:** I wonder if Yeah,

**Justin Carter:** escalations.

**Kyle Mirro:** that's why I wonder if there's maybe an opportunity for the them to be lined here as patterns or they might even be

### 00:50:00

**Justin Carter:** Yeah, I think so.

**Kyle Mirro:** the same thing. I don't know yet.

**Justin Carter:** Yeah, they might be because you know. Okay. Okay. So then and then it's like generally agent whisper again um

**Kyle Mirro:** Okay. Yeah.

**Justin Carter:** followed by meeting booked

**Kyle Mirro:** So, this is where it's now outside of even escalation. Yeah. So,

**Justin Carter:** handoff.

**Kyle Mirro:** meeting booked handoff. I'm going to put this up here. I don't know if that's true or not actually. So, meeting book meeting booked which is a Slack notification. Slack Slack notification that I'm meeting.

**Justin Carter:** Yeah.

**Kyle Mirro:** I don't I kind of have gripes with this one a little bit. Like that's helpful to know. It feels to me like a celebratory moment as opposed to take action unless like they booked a meeting for you for today, you know, prep for this meeting. That that's

**Justin Carter:** Yeah. Yeah. Yeah. Cuz like I was I was like,

### 00:50:48

**Kyle Mirro:** huge.

**Justin Carter:** "Okay, great. The meeting's booked. That's wonderful. But now maybe there's like a I agree with you.

**Kyle Mirro:** What's the relevance?

**Justin Carter:** Maybe it is like some kind of celebratory thing we can do. Like at the end of the day, we send you like one blast about like, hey, we were able to book x number of meetings with you over the next like five days or whatever it is, you know.

**Kyle Mirro:** which I know that's something in Slack they like to do um is like think about those little

**Justin Carter:** Uh

**Kyle Mirro:** moments and we do have like I was looking at something like this. I I I'm not sure if it's the right format or not yet, but like when you complete a session, you know, we could show it as done basically. And I don't know, maybe like, you know, kind of like when someone's anniversary, you know how they have the like confetti around someone's name in Slack?

**Justin Carter:** Oh yeah.

**Kyle Mirro:** Like I wonder if there's something special about a meeting booked or I don't know,

### 00:51:43

**Justin Carter:** Yeah.

**Kyle Mirro:** maybe it's too

**Justin Carter:** I guess I also like am worried about it being uh so like for if we have agents booking meetings

**Kyle Mirro:** much. Yeah.

**Justin Carter:** for me right across my like thousand leads that I'm responsible for or whatever it is. That could get real intense as far as like I booked you 50 meetings over the next two

**Kyle Mirro:** Yep.

**Justin Carter:** weeks and I'm like, "Oh god, when am I going to have time to actually do anything for any of these customers between those meetings, right?" Like,

**Kyle Mirro:** Yep. Yep.

**Justin Carter:** uh, then is then is it celebratory or is it like anxietyinducing?

**Kyle Mirro:** Yeah. I

**Justin Carter:** But I do agree with you like if there is a meeting booked, I would love for the today view to have a like maybe it's maybe it's that maybe like

**Kyle Mirro:** mean

**Justin Carter:** every day on the today view you see your burndown or like your list for your calendar and there's like new tags on any of the ones that were added since yesterday that you specifically didn't add and

### 00:52:49

**Kyle Mirro:** Yeah.

**Justin Carter:** and they can be like, "Oh, cool. I have a meeting at like 10:00 with, you know, Hilty or whatever the heck. Um, yeah.

**Kyle Mirro:** Yeah.

**Justin Carter:** And then then you get into like meeting prep stuff from Slack, which is not what we're working on, but you know, anyway. Um,

**Kyle Mirro:** No, it's it's it's

**Justin Carter:** and it Yeah.

**Kyle Mirro:** right.

**Justin Carter:** Okay, cool. Um, I do got to go here in like 20 minutes, so just have

**Kyle Mirro:** Sure. um send a broadcast message to a dedicated Slack channel for acceptance. They will have another SLA before a fallback message is sent to the lead. Okay. Uh I think you also saw this like the idea of like somebody not being able to accept it and then you broadcast it and still nobody accepts it. Then you send a fallback message and if we know who they are like we have their email address then we could just put this as an action item in the work mode basically saying like hey like nobody's able to reach out to this person it's

### 00:53:59

**Justin Carter:** Yeah,

**Kyle Mirro:** assigned to you but I know

**Justin Carter:** I think that particular use case that you just brought up is a good one.

**Kyle Mirro:** it's

**Justin Carter:** Another good one is an opportunity to like kind of stitch together all three of the surfaces and see how like the information is flowing between them or how they're

**Kyle Mirro:** Yeah.

**Justin Carter:** influencing one another rather.

**Kyle Mirro:** So maybe we'll put that one as like a separate one like the fall back which is describing what we just

**Justin Carter:** Um,

**Kyle Mirro:** said.

**Justin Carter:** okay.

**Kyle Mirro:** uh broadcast before sends

**Justin Carter:** All

**Kyle Mirro:** a lead.

**Justin Carter:** right.

**Kyle Mirro:** This can now be a task workload item signed and queued up something like

**Justin Carter:** Yeah.

**Kyle Mirro:** that.

**Justin Carter:** Yeah. Yeah. Cool. Uh, okay. Then qualified handoff is the next one. After meeting booked love

**Kyle Mirro:** I don't know if I like this. Okay. Qualified

**Justin Carter:** this one either.

**Kyle Mirro:** hit.

**Justin Carter:** Like I feel like very few scenarios will justify a handoff that I guess like if they exit the

### 00:55:15

**Kyle Mirro:** Yeah.

**Justin Carter:** buyer cadence that it's operating like cool that person is qualified and maybe because they meet some level of like score. It's like this person is like a 95 out of 100 and I

**Kyle Mirro:** Yeah.

**Justin Carter:** set a rule with my agent via personalization that is if any lead is qualified over 85,

**Kyle Mirro:** Yep.

**Justin Carter:** give them to me.

**Kyle Mirro:** Let me know. I mean, it's it's pretty ambiguous. I get concerned that I I get concerned that this is potentially considered noise. Like how do you make this actionable? I think is one one question. I get not every or is going to have the ability for meetings to be booked. Maybe they're not comfortable with it. Maybe it's not how they work. They don't have meetings for example with leads. So I can see this being valuable though, you know, you you don't want to

**Justin Carter:** But I guess well maybe there's like more to the word handoff there than what I'm initially thought of.

### 00:56:21

**Justin Carter:** Like I initially thought, oh, it's a handoff to the person directly like right now, which and then I'm going to like jump in or whatever somehow what depending on

**Kyle Mirro:** Uhhuh.

**Justin Carter:** the channel of communication. But perhaps the handoff is actually no like the agent agent is actually just

**Kyle Mirro:** That's escalation.

**Justin Carter:** done.

**Kyle Mirro:** Yep.

**Justin Carter:** It did everything it's going it was told it was supposed to do. And so the handoff here is like now it's just in the leads list as a qualified

**Kyle Mirro:** Yes. So that is how I interpreted this. And the other thing I meant to mention that I forgot is with both this and escalation, it kills the agentic loop. So when you give the agent goals, I want you to book a meeting, I want you to qualify them, I want you to get them to sign up for this webinar, whatever it might be. When these triggers happen, like an escalation or the handoff, it it no longer tries to do that. basically says, "I'm done." Like,

### 00:57:15

**Kyle Mirro:** "I'm it's your turn now, seller, to take on." With the soft escalation,

**Justin Carter:** Yeah.

**Kyle Mirro:** the agent will continue. So, the soft escalation is, "Hey, I'm just letting you know that they're engaging with me right now, but I'm going to still try to book a meeting. I'm still going to try to do X, Y, and Z." So, the agentic loop is continuing the loop in motion, whatever goals you set for that agent. That was one one important criteria in how this actually works that I don't know if I

**Justin Carter:** Yeah. Okay. Because like one other idea of like handoff and qualified to me could be and this would be

**Kyle Mirro:** mentioned.

**Justin Carter:** more like and maybe it's fits into something else so let me know but we're in a web chat or the customers in a web chat and they're like basically they've answered all the questions throughout that conversation to the agent to such that they they are qualified but then they've also asked like to speak with somebody in that same

**Kyle Mirro:** Yep.

### 00:58:06

**Justin Carter:** conversation. So at that point they're highly qualif or they're qualified but they're also asking for a human. So there's like a handoff escalation there. Um because like the agent did qualify them technically by so that at that point it has like completed

**Kyle Mirro:** Yep.

**Justin Carter:** its job arguably.

**Kyle Mirro:** Yep.

**Justin Carter:** Anyway,

**Kyle Mirro:** Yep.

**Justin Carter:** it's kind of a weird like nuance there between escalation and qualified uh in scenario.

**Kyle Mirro:** Yep.

**Justin Carter:** But anyway, that's what one thought I was having when I read that title.

**Kyle Mirro:** I also started talking to Tyler about like, do we want some type of like repository of all the leads that have been engaged?

**Justin Carter:** Um,

**Kyle Mirro:** And this is kind of interesting because it's spanning different use cases now. So like if we have a channel called live leads, it's so important that there's one channel to talk just about this thing shows up. It needs immediate attention. Now would we have different channels for different use cases like you know non-live leads? You're talking about handoffs and async emails and I don't know that that to me gets a little confusing but I do think you need to establish the mental model of this and how do you actually get back to you know understanding who you've been working

### 00:59:05

**Justin Carter:** Yeah.

**Kyle Mirro:** with.

**Justin Carter:** Yeah. Right. That's a good point. My complicated. Uh okay.

**Kyle Mirro:** Yeah.

**Justin Carter:** And then I think these are the last two on this doc or on the Figma file at the moment. So there is a agent created channel.

**Kyle Mirro:** Uh-huh. Uh,

**Justin Carter:** I don't know what that means.

**Kyle Mirro:** that must be what I'm referring to. What we actually we just talked about actually agent create.

**Justin Carter:** Live lead channel. So the agent creating that channel.

**Kyle Mirro:** Yeah,

**Justin Carter:** Okay.

**Kyle Mirro:** I think so.

**Justin Carter:** Or it's like a channel that the agent lives in

**Kyle Mirro:** might lead. Yeah, I don't know actually.

**Justin Carter:** essentially.

**Kyle Mirro:** I'm assuming it's this, but I actually don't know for sure. I remember talking to Tyler.

**Justin Carter:** I mean the exam the the screenshot here is literally the live lead's channel

**Kyle Mirro:** Oh, yes. I'm sorry.

**Justin Carter:** but

**Kyle Mirro:** Uh I don't know what to call this.

### 01:00:02

**Kyle Mirro:** Maybe auto channel. I see. Now, I did put that I put them all there. Of course, I know.

**Justin Carter:** I guess that feels like something that's part of just like

**Kyle Mirro:** Um,

**Justin Carter:** the installation like are you going to use buyer engagement

**Kyle Mirro:** it is.

**Justin Carter:** or sales engagement if So, and you've installed the Salesforce app into your Slack, that automatically creates a handful of channels for different things, but one of those channels that it's making is that live leads

**Kyle Mirro:** Yeah. the people well this is gets kind of interesting too right so

**Justin Carter:** channel.

**Kyle Mirro:** people assigned to the queue like this is now trying to match processes and permissions to Salesforce which we don't really do today so for example you create a queue in Salesforce using service cloud it's eight people you then go to Slack and say okay add those people to this channel now do you close off the ability to add people and it just tries to map back to Salesforce and who's in that queue. I think that would be the ideal experience until you unlock the fact that Omni is a specialized solution that you need permissions to because if I added you and you're not in the queue and say, "Hey, Justin, look, cool, cool bunch of leads are added to this channel and you go to accept one, you're going to get an error because you don't have access to Omni and all these other

### 01:01:22

**Justin Carter:** Right. I'm on the queue.

**Kyle Mirro:** things." So,

**Justin Carter:** Yeah. Yeah.

**Kyle Mirro:** I think there's special things maybe to note there.

**Justin Carter:** It somewhat dovetail into an idea I proposed to Chris and everyone on go with Slack at one point where I was like, if you add people to Slack channels, could you then also just automatically be granting them permissions in Salesforce based on the fact that they're in said Slack channel and therefore they must have to have certain permissions.

**Kyle Mirro:** Yep.

**Justin Carter:** Um,

**Kyle Mirro:** I I think that's

**Justin Carter:** which kind of the other direction of what you're saying, but because at this point it's like if I get added to the team,

**Kyle Mirro:** right.

**Justin Carter:** the Q team in Salesforce, I automatically get added to this live leads channel,

**Kyle Mirro:** Yeah. Yeah. No,

**Justin Carter:** right?

**Kyle Mirro:** I think that I mean when we when we get to a world like where organizationally like anybody can take on leads and maybe that's a setting that you just say in the beginning and you don't have to do all this crazy configuration.

### 01:02:18

**Kyle Mirro:** It could just be as simple as adding somebody to a Slack channel which get some permission to Omni, get some permission to Slack, get some permission to all Yeah, I I agree. There's a lot of bundles and you could have I don't know if I even showed you this before but starting to think about the information architecture and like obviously there's a way to have the messages feed through. was the lead list view, but also just like general education on how it works and you

**Justin Carter:** Yeah.

**Kyle Mirro:** know

**Justin Carter:** Yeah. I can still hear you. Oh,

**Kyle Mirro:** um All right. Well,

**Justin Carter:** go.

**Kyle Mirro:** then we just talked about that and then the last one is reply to email which we already have as part of the async. So, I don't think we actually need this one. Okay. So,

**Justin Carter:** Okay.

**Kyle Mirro:** I know you have 14 minutes. Um I think this is a good start. I'm thinking just kind of talking up

**Justin Carter:** Well, maybe.

### 01:03:03

**Justin Carter:** Yeah. So, you maybe just give it that hecking list that we just made and say like make each of these a use case. Well, not maybe not each, but like let's make these into use case tiles um within that use cases page.

**Kyle Mirro:** Yep.

**Justin Carter:** And then

**Kyle Mirro:** I'm going to add the transcript that we are talking about right now because I think there's a lot of goodness to it that gives it some

**Justin Carter:** Yeah.

**Kyle Mirro:** details. We want to make these. So, we want to create that current.

**Justin Carter:** Yeah.

**Kyle Mirro:** We want these cards.

**Justin Carter:** Just for my own Oh, sorry. Go

**Kyle Mirro:** I know say we want these cards.

**Justin Carter:** ahead.

**Kyle Mirro:** What? What's going on? We want these card. Yeah. Whoa. What? Just We want these cards to be scannable and scannable. Scannable and actionable. I just want to make sure it doesn't try to like say four summaries per tile or something like that.

### 01:04:01

**Kyle Mirro:** What were we going to

**Justin Carter:** Yeah. Yeah.

**Kyle Mirro:** say?

**Justin Carter:** Um, oh, I was just going to, it was like more of like a how you're doing it question. Um, so you're just going to be creating an MD file,

**Kyle Mirro:** Uhhuh.

**Justin Carter:** which is more or less the transcript of our conversation, and you'll be like, use this as grounding when making these tiles essentially, right?

**Kyle Mirro:** Oh,

**Justin Carter:** Is that what

**Kyle Mirro:** actually, I don't know. I wasn't planning on it.

**Justin Carter:** you're

**Kyle Mirro:** I was actually just planning on using it as input as part of the prompt to update the use cases.

**Justin Carter:** Oh, okay. I mean, I guess like It's sort of the same. I was just imagining you put it into a file and then you'd be like here's the file,

**Kyle Mirro:** Yeah.

**Justin Carter:** here's the prompt I want and here's the list of things and the

**Kyle Mirro:** Oh, so the the transcript would be the D file.

**Justin Carter:** file being would be a MD file that it could use as

### 01:04:56

**Kyle Mirro:** Yeah,

**Justin Carter:** like context.

**Kyle Mirro:** cool. Yeah, I have no problem with that. I was so that worked.

**Justin Carter:** Anyway, idea that's what you were already doing.

**Kyle Mirro:** That probably makes more sense.

**Justin Carter:** So that's why I was asking if that's how you do it,

**Kyle Mirro:** No,

**Justin Carter:** but the whole thing in as one

**Kyle Mirro:** I was just gonna actually literally just figure out a way to probably not copy and paste maybe.

**Justin Carter:** big.

**Kyle Mirro:** I don't know.

**Justin Carter:** Yeah. All

**Kyle Mirro:** U because the use case page itself becomes the essential MD file,

**Justin Carter:** right.

**Kyle Mirro:** I guess. But yeah, so I was going to put this in so we have all the use cases listed. I was going to maybe start some of these or at least getting some of the pieces in

**Justin Carter:** Sweet.

**Kyle Mirro:** place and then I feel like we're going to need this at some point which is like we need a fake Slack environment standing and we have a template from from Prantic maybe I can at least stand up so that we can start playing with it even if it's

### 01:05:42

**Justin Carter:** Yeah, I wonder if the I wonder so my thoughts on that are at least like how do you make it work

**Kyle Mirro:** janky.

**Justin Carter:** effectively? Like I have two.

**Kyle Mirro:** Yeah.

**Justin Carter:** One is like maybe it's another GitHub page in our current repo um and that it essentially like opens um or it's another get

**Kyle Mirro:** I have no clue how to do that, but I'm into it.

**Justin Carter:** or it's just another GitHub repo that is that Slack hosted as a GitHub page perhaps.

**Kyle Mirro:** I to just another GitHub repo in general.

**Justin Carter:** Um,

**Kyle Mirro:** What What's the downside or upside of having them combined or separate?

**Justin Carter:** so the the separate part might enable additional contributions from others in the future. like if we ended up building out like a really really robust Slack advanced experience, but it was like you and me did this stuff for,

**Kyle Mirro:** Yep.

**Justin Carter:** you know, x number of weeks and then Tiffany starts to having some

**Kyle Mirro:** Yep.

**Justin Carter:** Slack stuff she's working on, but instead of like building out a new Slack environment, she's just adding to ours that we already built.

### 01:06:57

**Kyle Mirro:** Yeah. This is where it's confusing because we would want this fake Slack environment to have access to all like the MD files and context that we're putting in, but at the same time, it's going to have its own new context and MD files because we're going to say like only use block, you know, D

**Justin Carter:** Yeah. Another thing that's interesting that's somewhat problematic and want and you want to like represent it as like a

**Kyle Mirro:** Hey.

**Justin Carter:** true onetoone is it should be showing up in a separate window, right? in a separate like almost like it's a right.

**Kyle Mirro:** Yeah.

**Justin Carter:** Um, and that's the like somewhat of the weird part like anyway,

**Kyle Mirro:** I

**Justin Carter:** I'm just trying to think of like obviously we could all always run this kind of stuff locally and h like I have a Slack that I run that I've ran locally that I built that's like a a app. It's not based on pantics,

**Kyle Mirro:** Uhhuh.

**Justin Carter:** but uh anyway, it was like my first try at it when I first got cla installed.

### 01:07:58

**Kyle Mirro:** Do you want to try that? Do you want to try to stand? So I agree. I think after speaking through it maybe makes sense as another GitHub repo.

**Justin Carter:** Um

**Kyle Mirro:** We can import any MD files that are irrelevant to it, but I'm thinking just to have a clean version with clear guidance that it can run with, I think probably makes a lot of

**Justin Carter:** yeah, I wonder if that's Yeah,

**Kyle Mirro:** sense.

**Justin Carter:** I can start thinking about how to do that. I don't I need to get uh do you have happen to have a link or whatever to whatever pantic built that we're

**Kyle Mirro:** I have a file on my computer.

**Justin Carter:** like

**Kyle Mirro:** I don't know how much I I messed with it. Uh,

**Justin Carter:** tonight and ask him if he can like shoot me the latest if he has any updated version of it like if it's already in a GitHub repo maybe it's like something I just fork for example

**Kyle Mirro:** I'm pretty sure he does. Yes.

### 01:08:44

**Kyle Mirro:** So, I will do this. I can start some of these um because that's part of what Tyler put together. And then I think what I would like to do specifically is maybe start looking at just getting messages more looking like they should. So structure messages and then if you want to start this piece of it then it's very clear at least as far as like polling

**Justin Carter:** Yeah. Yeah.

**Kyle Mirro:** requesting.

**Justin Carter:** Yeah. Okay, that sounds fair. And then perhaps tomorrow, I have a fair amount of time in the afternoon tomorrow as well.

**Kyle Mirro:** Okay. Yep.

**Justin Carter:** So, we could um we could get together again and work through some of this and maybe that's where we're like, okay, well, I'm going to work on this use case and you work on this case and then like we just go make our branches and start doing

**Kyle Mirro:** Yep.

**Justin Carter:** it.

**Kyle Mirro:** Yeah. I mean, I know we're still kind of in setup phase,

**Justin Carter:** Um,

**Kyle Mirro:** but I think the setup phase is going to enable us to do design phase

### 01:09:43

**Justin Carter:** oh yeah, like if we don't actually think about this kind of stuff,

**Kyle Mirro:** better.

**Justin Carter:** we will be stomping all over each other's work and then by the end of the week we'll be like, it's broken and nothing is working. Oh god.

**Kyle Mirro:** And Justin and Kyle haven't spoken in two weeks.

**Justin Carter:** Like yeah,

**Kyle Mirro:** It's the weirdest thing.

**Justin Carter:** they hate each other now because they each other's workout.

**Kyle Mirro:** Awesome. Well, I appreciate all the flexibility with this. I'm going to go ahead and jump in and start some of this to see what it can kind of spit out. Um,

**Justin Carter:** Okay,

**Kyle Mirro:** and then I'll push it before end of day and let's just see how well that works.

**Justin Carter:** cool. Yeah. I mean, so the other thing with like making branches that's advantageous is like you don't have to feel commit like stressed about like pushing it up to make sure I can get it like right then. You can it can be like later whenever it's

### 01:10:33

**Kyle Mirro:** Oh, so I guess when I right now in cursor actually in terminal I should say create a branch for the work I'm about to do

**Justin Carter:** Yeah, that's what I would do.

**Kyle Mirro:** basically.

**Justin Carter:** I say like and then like I want the branch to be called blah if it asks you,

**Kyle Mirro:** Yeah,

**Justin Carter:** you know,

**Kyle Mirro:** right.

**Justin Carter:** like this is like maybe it's like use case page update is the name of your branch or something like that,

**Kyle Mirro:** Yep.

**Justin Carter:** right?

**Kyle Mirro:** So, it's descriptive.

**Justin Carter:** That way we can figure out like if we ever have to revert or go back in time like we can know like when something generally happened you know.

**Kyle Mirro:** Yeah. Yep.

**Justin Carter:** Um good etiquette.

**Kyle Mirro:** Totally.

**Justin Carter:** Um yeah cool

**Kyle Mirro:** And then when I'm done,

**Justin Carter:** man.

**Kyle Mirro:** I should say push this branch to master or just push branch to origin. Sorry.

**Justin Carter:** So actually it's not push you would be so you would you have your branch

**Kyle Mirro:** Yeah.

### 01:11:26

**Justin Carter:** locally and you have you'll end up having two things locally at the moment once you do this you'll

**Kyle Mirro:** Yep. Mhm.

**Justin Carter:** have your system will be aware of your master branch and it'll be aware of your branch that you

**Kyle Mirro:** Yep. Mhm.

**Justin Carter:** made now in your case I don't think I'll be making any changes before you're done but let's say I did make something so then you would say on the ma main branch or master you would

**Kyle Mirro:** Yeah.

**Justin Carter:** say pull origin to like update it to the latest if there are any changes and then

**Kyle Mirro:** Yep.

**Justin Carter:** you say for your branch you're like merge back to master and then once it's done merging and resolving any conflicts should there be any I don't think there will be in this case um then you say okay now push it back up to origin

**Kyle Mirro:** I see. So I think what I'm going to do here is like let's see our steps are going to be create branch uh do the work then you're going

### 01:12:20

**Justin Carter:** Yep. And your brand right?

**Kyle Mirro:** to pull from what's

**Justin Carter:** So yeah. Yeah.

**Kyle Mirro:** that?

**Justin Carter:** Pull ma pole master pull or yeah pull origin master origin

**Kyle Mirro:** Yep.

**Justin Carter:** is like web site master is like main branch

**Kyle Mirro:** Yep.

**Justin Carter:** um pull origin then merge to or merge

**Kyle Mirro:** and then merge

**Justin Carter:** to master and you might want to say like merge branch to master in case you're

**Kyle Mirro:** master.

**Justin Carter:** like what merge what to um later when you're like you know six hours from

**Kyle Mirro:** Yeah.

**Justin Carter:** now and you're trying to do it you're Why

**Kyle Mirro:** But can I say basically like I know I know it's technically it's how it works but can I just basically say like you know

**Justin Carter:** didn't

**Kyle Mirro:** push push work to origin

**Justin Carter:** not in this? So that's the different than what that would be the last step. Push work to origin.

**Kyle Mirro:** because isn't pulling origin basically just pulling what's up in the wet like what's put up in Git right now onto my

### 01:13:25

**Justin Carter:** Yes.

**Kyle Mirro:** computer.

**Justin Carter:** So, in this case, it's going to be a moot point because there's no changes,

**Kyle Mirro:** Ah, okay. You're only doing that to make sure that like Hey,

**Justin Carter:** but it's like a it's like a Yeah.

**Kyle Mirro:** anything new?

**Justin Carter:** Basically, it's like, "Anything new? If so,

**Kyle Mirro:** I got you.

**Justin Carter:** make sure you give it to me before I do anything else right now." Um,

**Kyle Mirro:** Okay, that makes a lot more sense now.

**Justin Carter:** yeah. Yeah. Yeah. Yeah.

**Kyle Mirro:** Totally.

**Justin Carter:** So, it's like a it's just like a process order of operations just to make sure you don't mess yourself up basically.

**Kyle Mirro:** Thank you very much. Yes.

**Justin Carter:** Um, and then so yeah, now you're going to merge. it would be merge to master and then number five would be you know resolve any conflicts which is you know potentially an optional step if there is

**Kyle Mirro:** Yep.

**Justin Carter:** one. Um and then number six would be push to

### 01:14:04

**Kyle Mirro:** Yep.

**Justin Carter:** origin.

**Kyle Mirro:** And I imagine it it'll let me know number five after I try to merge it.

**Justin Carter:** Yeah it'll be like there's like conflicts you need to deal with this or like or you can probably ask it to even help you deal

**Kyle Mirro:** Yep. Yep. Sorry.

**Justin Carter:** with it at that point.

**Kyle Mirro:** All right. I hope you don't mind these super messy Figma files like random text.

**Justin Carter:** I don't mind. I don't mind.

**Kyle Mirro:** We could definitely clean it

**Justin Carter:** We're trying. Well,

**Kyle Mirro:** up.

**Justin Carter:** the thing is is we're also trying to figure out how to work in this whole brand new way.

**Kyle Mirro:** Yeah.

**Justin Carter:** So, it's

**Kyle Mirro:** I figured for like the UX on site like we'll communicate like how we talked about creating this and then how we talked about doing these

**Justin Carter:** like,

**Kyle Mirro:** things.

**Justin Carter:** yeah,

**Kyle Mirro:** Yeah.

**Justin Carter:** and I mean, who knows? We'll probably learn maybe we'll learn something like, ah, Justin was just totally wrong on this particular step that wasn't necessary anymore because of AI or whatever, you know.

### 01:14:50

**Kyle Mirro:** It's better to have something that than than nothing at all and just be ambiguous.

**Justin Carter:** Um,

**Kyle Mirro:** So I'd rather learn something that's wrong than not know at

**Justin Carter:** yeah, right.

**Kyle Mirro:** all.

**Justin Carter:** At least then we know we went the wrong way and why. So, okay, cool, man. All right, I got to go take Remis to Lego,

**Kyle Mirro:** Awesome.

**Justin Carter:** which I'm This is going to be fun.

**Kyle Mirro:** Is it
