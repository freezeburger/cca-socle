import React from "react"


class Header extends React.Component {

  time = (new Date()).toLocaleTimeString()

  tick(){
    this.time = (new Date()).toLocaleTimeString()
    //console.log(this.time)
    this.setState({});
  }

  /* constructor(props:any){
    super(props);
    setInterval(() => this.tick(), 1000);
  } */

  intervalId: any;
  componentDidMount(){
     this.intervalId = setInterval(() => this.tick(), 1000);
  }

  componentWillUnmount(){
     clearInterval(this.intervalId);
  }

  render() {
    return (
      <header>
        <h1>Welcome to My App</h1>
        <h2>{ this.time }</h2>
      </header>
    )
  }
}

export default Header