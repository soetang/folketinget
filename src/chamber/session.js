import * as T from 'three'
import {buildQuestionDesk} from './question-desk.js'
import {createSpeech} from './speech.js'

// Chamber-local coordinates. The brass rail projects to x=2.728.
// Turn left only on the landing behind the return of the speaking desk.
export function onSpeakerRoute(x,z){
 if(z>=-1.06||z< -3.64)return false
 if(z<=-2.8)return x>=1.43&&x<=3.13
 const flare=Math.max(0,z+1.53)*.34
 return Math.abs(x-3.02)<=.11+flare
}

// Smooth eye travel over the four 20 cm rises. The dais has no carpet.
export function speakerRise(x,z){
 if(!onSpeakerRoute(x,z))return 0
 return .77*T.MathUtils.clamp((-z-1.575)/1.08,0,1)
}

function questionTable(geometry,timber,hall){
 const table=new T.Group()
 table.name='Spørgetime'
 table.visible=false
 const {batch,flush}=geometry,previous=batch.scene
 flush()
 batch.scene=table
 buildQuestionDesk(geometry,timber)
 flush()
 batch.scene=previous
 hall.add(table)
 return table
}

export function chamberSession(geometry,timber,{hall,daylight,focusView,clearControls,startQuestions}){
 const table=questionTable(geometry,timber,hall)
 const speech=createSpeech({focusView,clearControls})
 const questions={label:'E  ·  Start spørgetime',activate:startQuestions}
 function reset(questions){
  speech.stop()
  if(table.visible!==questions){
   table.visible=questions
   daylight.shadow.needsUpdate=true
  }
 }
 function microphone(x,z){
  if(table.visible&&x>=-1.33&&x<=-.74&&Math.abs(z)<.41)return 'Spørgetime'
  if(onSpeakerRoute(x,z)&&x<2.17&&z< -2.8)return 'Talerstolen'
 }
 function update(position,inside,look){
  const x=position.x-41,z=position.z+73
  const title=inside&&microphone(x,z)
  if(!title){
   if(speech.active)speech.stop()
   if(inside&&!table.visible&&Math.abs(x)<1.25&&Math.abs(z)<.95)return questions
   return
  }
  speech.update()
  const label=speech.active?'E  ·  Afslut tale':'E  ·  Hold tale'
  function activate(){
   if(speech.active)return speech.stop()
   look(title==='Spørgetime'?-Math.PI/2:Math.PI,-.21)
   clearControls()
   speech.start(title)
  }
  return {label,activate}
 }
 return {reset,update,table,get editing(){return speech.editing}}
}