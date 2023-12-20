import { MantineSize, TextInput as MantineTextInput, TextInputProps as MantineTextInputProps } from '@mantine/core';
import classes from './textinput.module.css';

type TextInputProps = {
    descriptionProps?: Record<string, any>;
    disabled?: boolean;
    labelProps?: Record<string, any>;
  } & MantineTextInputProps;
  
  export const TextInput:React.FC<TextInputProps> = ({ description, labelProps, ...restProps }) => {
    return (
      <div className={classes.test}>
        {labelProps && <div>{labelProps.label}</div>}
        <MantineTextInput {...restProps} />
        {description && <div>{description}</div>}
      </div>
    );
  }
 
  export default {TextInput}