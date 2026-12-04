import { StyleSheet } from "react-native";

// Main stylesheet used for components.
export const styles = StyleSheet.create({
    viewportContainer: {
        homeScreen: {
            backgroundImage: "linear-gradient(191deg, #4C097E 25.01%, #3D1D91 75.01%)"
        },
	    backgroundImage: "linear-gradient(180deg, #4C097E 43.76%, #3D1D91 100%)",
        flex: 1,
        minHeight: '100%',
        flexDirection: 'column',
        paddingHorizontal: 25,
        paddingVertical: 20,
        gap: 10,
        // overflow: 'scroll'
    },

    container: {
        flex: 1,
        backgroundColor: '#ffffff',
        paddingHorizontal: 20,
        paddingVertical: 10,

    },

    logotype: {
        fontSize: 48,
        fontFamily: 'calSans',
        maxWidth: 600,
        color: '#ffffff',
        filter: "drop-shadow(0px 0px 12px #5A189A);",
        marginBottom: 25
    },
    h1: {
        fontSize: 24,
        fontFamily: "comfortaa",
        fontWeight: 'bold',
	    color: "#ffffff"
    },
    h2: {
        fontSize: 20,
        fontFamily: "comfortaa",
        fontWeight: 'semibold',
	    color: "#ffffff"
    },

    hr: {
        borderColor: '#ffffff',
        borderBottomWidth: 1,
        borderRadius: 5
    },
    textInput: {
        placeholder: {
            colour: '#E0AAFF'
        },
        backgroundColor: "#240046",
        color: '#C77DFF',

        fontSize: 16,
        fontFamily: "comfortaa",
        // textAlign: 'center',

        boxShadow: '0 1px 6px 0 rgba(224, 170, 255, 0.17) inset',

        borderRadius: 25,

        paddingHorizontal: 20,
        paddingVertical: 10,

        width: '100%',
        maxWidth: 400
    },
    button: {
        text: {
            fontSize: 16,
            fontFamily: "comfortaa",
            textAlign: 'center',
            color: '#ffff',
        },
	hover: {
            backgroundColor: '#9D4EDD'
	    },
        pressed: {
            backgroundColor: '#5A189A',
            transition: 'background-color 0s'
        },

        backgroundColor: '#7B2CBF',
		transition: 'background-color 0.25s',

        shadowOpacity: 0.15,
        shadowRadius: 5,
        shadowColor: "#9D4EDD",
        shadowOffset: {width: 0, height: 1},
        elevation: 5,

        borderRadius: 25,

        paddingHorizontal: 20,
        paddingVertical: 10,

        width: '100%',
        maxWidth: 400
    },
    linkStyle: {
        fontFamily: "comfortaa",
        fontWeight: 'bold',
        color: '#E0AAFF'
    },

    taskBlock: {
        date: {
            fontSize: 12,
            fontWeight: 'light',
            fontFamily: "comfortaa",
            color: '#FFFF'
        },
        title: {
            fontSize: 20,
            fontFamily: "comfortaa",
            fontWeight: 'bold',
            color: '#FFFF'
        },
        description: {
            fontSize: 14,
            fontFamily: "comfortaa",
            color: '#FFFF'
        },
        editButton: {
            fontSize: 12,
            fontFamily: "comfortaa",
            fontWeight: "bold",
            color: "#FFBAB8",

            width: '100%',
            textAlign: 'right'
        },
        deleteButton: {
            fontSize: 12,
            fontFamily: "comfortaa",
            fontWeight: "bold",
            color: "#FF5C5C",
        },
        actions: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            gap: 15
        },
		checkBox: {
			position: "absolute",
			right: 15,
			top: 15,
			zIndex: 5,
			elevation: 5,
		},


        backgroundColor: 'rgba(54, 6, 91, 1)',
        boxShadow: '1px 2px 2px 0 rgba(185, 255, 251, 0.15) inset, 0 2px 5px 0 rgba(0, 0, 0, 0.50)',
        elevation: 5,

        border: '1.5px solid rgba(162, 95, 255, 0.3)',
        borderRadius: 25,

        paddingHorizontal: 15,
        paddingVertical: 12,
        gap: 5, 
        maxWidth: 500,
        marginHorizontal: 5,
        marginBottom: 10,
    },

    navMenu: {
		button: {
			text: {
				fontSize: 14,
				fontFamily: "comfortaa",
				fontWeight: 'bold',
				color: "#fff",
			},
			hover: {
				backgroundColor: "rgba(51, 33, 67, 0.95)",
				},
			pressed: {
				backgroundColor: "rgba(35, 23, 55, 0.95)",
				transition: 'background-color 0s'
			},
			transition: 'background-color 0.25s',
				backgroundColor: "rgba(41, 26, 65, 0.95)",
			paddingVertical: 8,
			paddingHorizontal: 10,
			borderRadius: 16,
		},
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
		alignItems: 'center',
        
        backgroundColor: "rgba(41, 26, 65, 0.95)",
        borderRadius: 16,
        border: '1px solid rgba(244, 128, 255, 0.27)',
        
        paddingHorizontal: 25,
	paddingVertical: 2,
        borderRadius: 25,

        boxShadow: '1px 2px 1.5px 0 rgba(231, 179, 255, 0.25) inset, 0 1px 5px 0 rgba(0, 0, 0, 0.15)',
        effects: 110
    },

    devUserIcon: {
        backgroundColor: '#c4c4c4',
        borderRadius: 25,
        width: 50,
        height: 50,
        position: 'absolute',
        right: 20,
        top: 15
    },
	
	scrollSelect: {
		titleContainer: {
			display: "flex",
			flexDirection: "row",
			justifyContent: "center",
		},
		title: {
		    	fontSize: 16,
		    	fontWeight: 'light',
		    	fontFamily: "comfortaa",
			color: '#ffffff',
		},
		slider: {
			backgroundColor: "#000000",
			color: "#ffffff"
		},
		backgroundColor: "#240046",
		boxShadow: '0 1px 6px 0 rgba(224, 170, 255, 0.17) inset',
		borderRadius: 25,
		padding: 20,
		margin: 5,
		width: '100%',
		maxWidth: 400
	},
	confirmModal: {
		overlay: {
			flex: 1,
			justifyContent: 'center',
			alignItems: 'center',
			padding: 20,
			backgroundColor: 'rgba(0, 0, 0, 0.6)'
		},
		box: {
			width: '100%',
			maxWidth: 400,
			gap: 10,
			padding: 20,
			borderRadius: 20,
			backgroundColor: '#240046'
		},
		text: {
			fontSize: 20,
			fontFamily: "comfortaa",
			fontWeight: 'bold',
			textAlign: 'center',
			color: '#ffffff',
			marginBottom: 10
		}
	},
	taskrScreen: {
		title: {
			fontSize: 40,
			fontFamily: "comfortaa",
			fontWeight: 'bold',
			color: '#ffffff',
			marginTop: 10,
			marginBottom: 10
		},
		grid: {
			flex: 1,
			gap: 12
		},
		row: {
			flex: 1,
			flexDirection: 'row',
			gap: 12
		},
		tile: {
			flex: 1,
			alignItems: 'center',
			justifyContent: 'center',
			padding: 10,
			borderRadius: 20
		},
		tileText: {
			fontSize: 22,
			fontFamily: "comfortaa",
			fontWeight: 'bold',
			textAlign: 'center',
			color: '#ffffff'
		}
	},
	wheelPicker: {
		row: {
			flexDirection: 'row',
			width: '100%',
			gap: 5
		},
		highlight: {
			position: 'absolute',
			left: 0,
			right: 0,
			borderRadius: 10,
			backgroundColor: 'rgba(224, 170, 255, 0.18)',
			pointerEvents: 'none'
		},
		item: {
			alignItems: 'center',
			justifyContent: 'center'
		},
		text: {
			fontSize: 18,
			fontFamily: "comfortaa",
			color: '#ffffff',
			textAlign: 'center'
		},
		label: {
			fontSize: 12,
			fontFamily: "comfortaa",
			color: '#ffffff',
			textAlign: 'center',
			marginBottom: 4
		}
	},
	reminderHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		width: "100%"
	},
	timeSelect: {
		text: {
			fontSize: 16,
			fontWeight: 'light',
			fontFamily: "comfortaa",
			color: '#ffffff',
			margin: 10,
		},
		backgroundColor: '#251064',
		borderRadius: 25,
		padding: 20,
		alignItems: "center",
		width: '100%',
		maxWidth: 400

	},

    calenderStyles: {
	    isMobile: false,
	    calender: {
		timeStamp: {
			color: '#7B2CBF',
			fontSize: 18,
			minWidth: "10%",
			maxWidth: "10%",
			flexShrink: 1,
		},
		currentTime: {color: "#C77DFF", fontWeight: "bold", fontSize: 20},
		tsContainer: {
			display: "flex",
			flexDirection: "row",
			alignItems: "center",
			textAlign: "left",
		},
		daySeperator: {
			borderBottomWidth: 3,
			borderColor: "#9D4EDD",
			borderRadius: 1
		},
		header: {
			flexDirection: "row",
			paddingTop: 2,
			paddingBottom: 2,
			paddingLeft: "10%",

		},
		taskContainer: {
			paddingTop: 20,
			paddingBottom: 20,
			flexGrow: 2, 
			flexShrink: 2,
			flexBasis: "0px",
			maxWidth: "calc(100% / 7)",
			height: "100%",
			curDay: {
				backgroundColor: "#240046",
			},
			overflow: "hidden",
		},
		headerLabels: {
			flexGrow: 2, 
			flexShrink: 2,
			flexBasis: "0px",
			fontSize: 18,
			textAlign: "center",
			color: "#9D4EDD",
			maxWidth: "calc(100% / 7)",
			curDay: {
				color: "#C77DFF",
				fontWeight: "bold"
			}
		},
		marginBottom: 30


	    },
	    calTask: {
		taskHeader: {
			backgroundColor: "red",
			fontSize: 10,
			borderRadius: 5,
			paddingLeft: 2,
			fontFamily: "comfortaa",
			color: "#10002B",
		},
		completed: {
			backgroundColor: "green"
		},
		titleText: {
			fontFamily: "comfortaa",
			fontStyle: "bold",
			fontSize: 16,
			color: "black",
		},
		margin: "0 0 0 0",
		backgroundColor: '#C77DFF',
		borderRadius: 10,
		paddingHorizontal: 2,
		paddingVertical: 2,
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	    }
    },

    mobileCalenderStyles: {
	    isMobile: true,
	    calender: {
		timeStamp: {
			color: '#7B2CBF',
			fontSize: 8,
			minWidth: "10%",
			maxWidth: "10%",
			flexShrink: 1,
		},
		currentTime: {color: "#C77DFF", fontWeight: "bold", fontSize: 10},
		tsContainer: {
			display: "flex",
			flexDirection: "row",
			alignItems: "center",
			textAlign: "left",
		},
		daySeperator: {
			borderBottomWidth: 3,
			borderColor: "#9D4EDD",
			borderRadius: 1
		},
		header: {
			flexDirection: "row",
			paddingTop: 2,
			paddingBottom: 2,
			paddingLeft: "10%",
		},
		taskContainer: {
			paddingTop: 10,
			paddingBottom: 10,
			flexGrow: 2, 
			flexShrink: 2,
			flexBasis: "0px",
			width: "calc(100% / 7)",
			minWidth: "calc(100% / 7)",
			alignItems: "center",
			height: "100%",
			curDay: {
				backgroundColor: "#240046",
			},
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap",
		},
		headerLabels: {
			flexGrow: 2, 
			flexShrink: 2,
			flexBasis: 0,
			fontSize: 8,
			textAlign: "center",
			color: "#9D4EDD",
			maxWidth: "14.3%",
			minWidth: "14.3%",
			curDay: {
				color: "#C77DFF",
				fontWeight: "bold"
			}
		},


	    },
	    calTask: {
		taskHeader: {
			backgroundColor: "red",
			fontSize: 1,
			fontFamily: "comfortaa",
			color: "#10002B",
		},
		completed: {
			backgroundColor: "green"
		},
		titleText: {
			fontFamily: "comfortaa",
			fontStyle: "bold",
			fontSize: 1,
			color: "black",
		},
		margin: "0 0 0 0",
		borderRadius: 8,
		width: "95%",
		backgroundColor: '#C77DFF',
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	    }
    },
});
