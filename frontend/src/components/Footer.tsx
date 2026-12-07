import React from "react"


console.log('Footer');

/**
 * Custom hook to get the current time as a string in "hh:mm:ss" format.
 *
 * 
 * @example
 * const time = useTime();
 * console.log(time); // "hh:mm:ss"
 */
const useTime = () => {
  const [ time, setTime ] = React.useState( (new Date()).toLocaleTimeString() );

  //component did mount 
  React.useEffect(() => {
    const intervalId = setInterval(() => {
      setTime((new Date()).toLocaleTimeString());
    }, 1000);

    //component will unmount
    return () => clearInterval(intervalId);
  }, []);

  return time;
}

const Footer = () => {

  const time = useTime();

  return (
   <footer>
     <h2>Current Time: {time}</h2>
     <p>© 2024 My App. All rights reserved.</p>
   </footer>
  )
}

export default Footer