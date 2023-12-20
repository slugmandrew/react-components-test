import { Paper as MantinePaper, PaperBaseProps as MantinePaperProps} from '@mantine/core';
import React, { ReactNode } from 'react';
import classes from './paper.module.css'

type PaperProps = {
  children: ReactNode,
  p?: string
} & Pick<MantinePaperProps, "withBorder" | "radius" | "shadow"  >


export const Paper: React.FC<PaperProps> = ({children, p="md", ...props}) => {

  return (
     <MantinePaper className={classes.paper} p={p} pt="xs" miw="500px" {...props}>
        {children}
    </MantinePaper>
    
  );
}
export default {Paper} 