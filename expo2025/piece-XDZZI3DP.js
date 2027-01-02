var event=false;function planTrip(enabled){event=!!enabled}function boarding(){const toEvent=event;event=false;return toEvent}export{planTrip,boarding};
