// Lay out the face from the outer rim inwards. Leave the origin at
// the spindle, ready for the hands specific to each clock.
export function clockFace(c,centre,ground,rings,ink,minuteRadius,tickLength){
  c.fillStyle=ground
  c.fillRect(0,0,centre*2,centre*2)
  c.translate(centre,centre)
  for(const [radius,color] of rings){
    c.fillStyle=color
    c.beginPath()
    c.arc(0,0,radius,0,2*Math.PI)
    c.fill()
  }
  c.fillStyle=ink
  for(let i=0;i<12;i++){
    c.fillRect(-3,-minuteRadius,6,tickLength)
    c.rotate(Math.PI/6)
  }
}
