import type { FC, PropsWithChildren } from "react";
import type { PropsWithVariant } from "../types";


interface ButtonProps extends PropsWithChildren, PropsWithVariant {
    disabled?: boolean;
    onClick?: () => void;
} 

/**
 * @example
 * <Button>Text Content</Button>;
 * <Button disabled>Text Content</Button>;
 * <Button onClick={() => alert('Clicked!')}>Text Content</Button>;
 * <Button variant="primary | secondary">Text Content</Button>;
 */
const Button:FC<ButtonProps> = (props) => {
    return(
        <button 
            disabled={props.disabled} 
            onClick={props.onClick} 
            style={{ backgroundColor: props.variant === "primary" ? "blue" : props.variant === "secondary" ? "gray" : undefined }}
        >
            { props.children ?? "Default Text"}
        </button>
    )
}

export default Button