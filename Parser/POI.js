var POI = function(nm, lt, lg, r){

	this.name = nm;
	this.lat = lt;
	this.lng = lg;
	this.ratings = [].concat(r);

	let currentDate = new Date();
	this.lastUpdate = currentDate.getDate()+"/"+currentDate.getMonth()+"/"+currentDate.getFullYear();
}
	
POI.prototype.averageRatings = function(){
	var total = this.ratings.reduce((acc, elt) => acc + parseInt(elt), 0);
	return total / this.ratings.length;

};
	
POI.prototype.addRating = function(rating){
	let currentDate = new Date();
	this.lastUpdate = currentDate.getDate()+"/"+currentDate.getMonth()+"/"+currentDate.getFullYear();
	this.ratings.push(rating);
};


module.exports = POI;